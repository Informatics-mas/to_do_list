function Todo(title, description, dueDate, priority, completed = false, checklist = [], id = crypto.randomUUID()) {

    return {
        id,
        title,
        description,
        dueDate,
        priority,
        completed,
        checklist
    };
}

export { Todo };