import { Project } from '../logic/projectfactory.js';
import { Todo } from '../logic/todofactory.js';

// Project Management Functions
function createProject(name) {
    return Project(name);
}

function modifyProject(project, newName) {
    project.name = newName;
    return project;
}

function deleteProject(projects, projectId) {
    return projects.filter((project, index) => index !== projectId);
}

function addTodoToProject(project, todo) {
    project.todos.push(todo);
    return project;
}

function removeTodoFromProject(project, todoId) {
    project.todos = project.todos.filter(todo => todo.id !== todoId);
    return project;
}

// Todo Management Functions
function createTodo(title, description, dueDate, priority, completed = false, checklist = []) {
    return Todo(title, description, dueDate, priority, completed, checklist);
}

function modifyTodo(todo, updates) {
    // mutate existing todo object for simplicity
    Object.assign(todo, updates);
    return todo;
}

function deleteTodoFromProject(project, todoId) {
    project.todos = project.todos.filter(todo => todo.id !== todoId);
    return project;
}

function markTodoComplete(todo, isComplete = true) {
    todo.completed = isComplete;
    return todo;
}

function getTodosFromProject(project) {
    return project.todos;
}

function getTodoById(project, todoId) {
    return project.todos.find(todo => todo.id === todoId);
}

export {
    createProject,
    modifyProject,
    deleteProject,
    addTodoToProject,
    removeTodoFromProject,
    createTodo,
    modifyTodo,
    deleteTodoFromProject,
    markTodoComplete,
    getTodosFromProject,
    getTodoById
};
