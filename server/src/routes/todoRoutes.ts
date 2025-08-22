import { Router } from 'express';
import { listTodos, getTodo, createTodo, updateTodo, deleteTodo, toggleTodo } from '../controllers/todoController';

const todoRoutes = Router();

todoRoutes.get('/', listTodos);
todoRoutes.get('/:id', getTodo);
todoRoutes.post('/', createTodo);
todoRoutes.patch('/:id', updateTodo);
todoRoutes.delete('/:id', deleteTodo);
todoRoutes.patch('/:id/toggle', toggleTodo);

export default todoRoutes;
