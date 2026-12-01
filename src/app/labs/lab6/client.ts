import axios from "axios";

const axiosWithCredentials = axios.create({ withCredentials: true });

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;
const USERS_API = `${HTTP_SERVER}/api/users`;

export type Todo = {
  _id: string;
  title: string;
  completed: boolean;
  description?: string;
};

export type User = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
  email?: string;
  role: string;
  loginId?: string;
};

export const fetchLab6Status = async () => {
  const { data } = await axios.get(`${HTTP_SERVER}/lab6/status`);
  return data;
};

export const fetchTodos = async (completed?: boolean) => {
  const url = completed === undefined ? TODOS_API : `${TODOS_API}?completed=${completed}`;
  const { data } = await axios.get(url);
  return data as Todo[];
};

export const fetchTodoById = async (todoId: string) => {
  const { data } = await axios.get(`${TODOS_API}/${todoId}`);
  return data as Todo;
};

export const createTodo = async (todo: Omit<Todo, "_id">) => {
  const { data } = await axios.post(TODOS_API, todo);
  return data as Todo;
};

export const updateTodo = async (todoId: string, todo: Partial<Todo>) => {
  const { data } = await axios.put(`${TODOS_API}/${todoId}`, todo);
  return data;
};

export const deleteTodo = async (todoId: string) => {
  const { data } = await axios.delete(`${TODOS_API}/${todoId}`);
  return data;
};

export const findAllUsers = async () => {
  const { data } = await axiosWithCredentials.get(USERS_API);
  return data as User[];
};

export const findUsersByRole = async (role: string) => {
  const { data } = await axios.get(`${USERS_API}?role=${role}`);
  return data as User[];
};

export const findUsersByPartialName = async (name: string) => {
  const { data } = await axios.get(`${USERS_API}?name=${encodeURIComponent(name)}`);
  return data as User[];
};

export const findUserById = async (userId: string) => {
  const { data } = await axios.get(`${USERS_API}/${userId}`);
  return data as User;
};

export const createUser = async (user: Omit<User, "_id"> & { password: string; section: string }) => {
  const { data } = await axiosWithCredentials.post(USERS_API, user);
  return data as User;
};

export const updateUser = async (user: User) => {
  const { data } = await axiosWithCredentials.put(`${USERS_API}/${user._id}`, user);
  return data as User;
};

export const deleteUser = async (userId: string) => {
  const { data } = await axiosWithCredentials.delete(`${USERS_API}/${userId}`);
  return data;
};
