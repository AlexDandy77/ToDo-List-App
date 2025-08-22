import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { CreateTodoSchema, UpdateTodoSchema, ListQuerySchema } from '../utils/validators';

export async function listTodos(req: Request, res: Response) {
  const { page, limit, q, status, sortBy, order } = ListQuerySchema.parse(req.query);

  const where: any = {};

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (status === 'active') where.isCompleted = false;
  if (status === 'completed') where.isCompleted = true;

  const [total, data] = await Promise.all([
    prisma.todo.count({ where }),
    prisma.todo.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  const pages = Math.ceil(total / limit) || 1;

  res.json({
    data,
    pagination: { page, limit, total, pages },
  });
}

export async function getTodo(req: Request, res: Response) {
  const todo = await prisma.todo.findUniqueOrThrow({ where: { id: req.params.id } });
  res.json({ data: todo });
}

export async function createTodo(req: Request, res: Response) {
  const payload = CreateTodoSchema.parse(req.body);
  const todo = await prisma.todo.create({ data: payload });
  res.status(201).json({ data: todo });
}

export async function updateTodo(req: Request, res: Response) {
  const payload = UpdateTodoSchema.parse(req.body);
  const todo = await prisma.todo.update({
    where: { id: req.params.id },
    data: payload,
  });
  res.json({ data: todo });
}

export async function deleteTodo(req: Request, res: Response) {
  await prisma.todo.delete({ where: { id: req.params.id } });
  res.status(204).send();
}

export async function toggleTodo(req: Request, res: Response) {
  const todo = await prisma.todo.findUniqueOrThrow({ where: { id: req.params.id } });
  const updated = await prisma.todo.update({
    where: { id: todo.id },
    data: { isCompleted: !todo.isCompleted },
  });
  res.json({ data: updated });
}
