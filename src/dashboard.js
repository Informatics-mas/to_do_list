import {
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
} from './ui/applicationview.js';

export function loadmenu() {
    const content = document.getElementById("content");
    content.innerHTML = "";

    const conta = document.createElement("div");
    conta.className = "conta";

    const containe = document.createElement("div");
    containe.className = "containe";

    const addBtn = document.createElement("button");
    addBtn.id = "addProjectBtn";
    addBtn.textContent = "Add project +";

    const container = document.createElement("div");
    container.className = "container";

    // Projects storage
    let projects = [];
    let currentProject = null;
    let currentTodo = null;
    let tempChecklist = [];

    // --- LOCALSTORAGE FUNCTIONS ---
    const saveProjectsToStorage = () => {
        localStorage.setItem('projects', JSON.stringify(projects));
    };

    const loadProjectsFromStorage = () => {
        const stored = localStorage.getItem('projects');
        if (stored) {
            projects = JSON.parse(stored);
        }
    };

    // Load projects on page load
    loadProjectsFromStorage();

    // Render all stored projects
    const renderStoredProjects = () => {
        containe.innerHTML = "";
        projects.forEach(project => {
            createProjectItem(project, containe);
        });
    };

    renderStoredProjects();

    // --- CHECKLIST HELPERS ---
    function renderChecklist() {
        const ul = document.getElementById('checklistDisplay');
        if (!ul) return;
        ul.innerHTML = '';
        tempChecklist.forEach((item, idx) => {
            const li = document.createElement('li');
            li.style.cssText = 'display:flex; justify-content:space-between; align-items:center; gap:8px; padding:4px 0;';
            const span = document.createElement('span');
            span.textContent = item;
            const del = document.createElement('button');
            del.textContent = '✕';
            del.style.cssText = 'background:transparent; border:none; color:#c0392b; cursor:pointer;';
            del.onclick = () => { tempChecklist.splice(idx, 1); renderChecklist(); };
            li.appendChild(span);
            li.appendChild(del);
            ul.appendChild(li);
        });
    }

    // Hook add-checklist-item button in modal
    const addCheckBtn = document.getElementById('addCheckItem');
    const checkInput = document.getElementById('checkItem');
    if (addCheckBtn && checkInput) {
        addCheckBtn.addEventListener('click', () => {
            const v = checkInput.value.trim();
            if (v) {
                tempChecklist.push(v);
                renderChecklist();
                checkInput.value = '';
            }
        });
    }

    // --- LOGIQUE POUR AJOUTER UN PROJET (MODALE SIMPLE) ---
    addBtn.addEventListener('click', () => {
        const modal = document.getElementById('modalOverlay');
        const input = document.getElementById('userInput');

        if (modal) {
            modal.style.display = 'flex';

            const cancel = document.getElementById('cancelBtn');
            const confirm = document.getElementById('confirmBtn');

            cancel.onclick = () => {
                modal.style.display = 'none';
                input.value = "";
            };

            confirm.onclick = () => {
                const value = input.value;
                if (value.trim() !== "") {
                    // Créer le projet en utilisant la factory
                    const newProject = createProject(value);
                    projects.push(newProject);
                    saveProjectsToStorage();
                    createProjectItem(newProject, containe);
                    modal.style.display = 'none';
                    input.value = "";
                }
            };
        }
    });

    // --- FONCTION POUR CRÉER UN ÉLÉMENT DE PROJET ---
    function createProjectItem(project, parent) {
        const item = document.createElement("div");
        item.className = "project-item";
        item.textContent = project.name;
        item.dataset.projectId = projects.indexOf(project);

        // Bouton Éditer (Crayon)
        const editBtn = document.createElement('button');
        editBtn.textContent = "✍️";
        
        // Bouton Supprimer (Poubelle)
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = "🗑️";

        // LOGIQUE SUPPRIMER
        deleteBtn.onclick = () => {
            const projectIndex = projects.indexOf(project);
            projects = deleteProject(projects, projectIndex);
            saveProjectsToStorage();
            item.remove();
            container.innerHTML = "";
            currentProject = null;
        };

        // LOGIQUE ÉDITER (Ouvrir le formulaire complet)
        editBtn.onclick = () => {
            currentProject = project;
            const projectFormModal = document.getElementById("projectFormModal");
            if (projectFormModal) {
                projectFormModal.style.display = 'flex';
                
                // Pré-remplir le titre
                const formTitle = document.getElementById('title');
                if(formTitle) formTitle.value = project.name;

                // Charger les todos du projet
                displayProjectTodos(project, container);

                const closeForm = document.getElementById('CancelBtn');
                const confirmForm = document.getElementById('ConfirmBtn');

                closeForm.onclick = () => {
                    projectFormModal.style.display = 'none';
                };

                confirmForm.onclick = (e) => {
                    e.preventDefault();
                    const newName = document.getElementById('title').value;
                    if (newName.trim() !== "") {
                        modifyProject(project, newName);
                        saveProjectsToStorage();
                        item.textContent = newName;
                        // Re-append buttons
                        item.appendChild(editBtn);
                        item.appendChild(deleteBtn);
                    }
                    projectFormModal.style.display = 'none';
                };
            }
        };

        item.appendChild(editBtn);
        item.appendChild(deleteBtn);
        parent.appendChild(item);
    }

    // --- DISPLAY TODOS FOR PROJECT ---
    function displayProjectTodos(project, parentContainer) {
        parentContainer.innerHTML = "";
        
        // Add "Add Todo" button
        const addTodoBtn = document.createElement("button");
        addTodoBtn.textContent = "+ Add Todo";
        addTodoBtn.style.cssText = "width: 100%; padding: 10px; margin-bottom: 15px; background-color: var(--accent-green); color: var(--bg-paper); border: 2px solid var(--text-main); border-radius: 10px; cursor: pointer; font-weight: bold;";
        
        addTodoBtn.onclick = () => {
            const projectFormModal = document.getElementById("projectFormModal");
            if (projectFormModal) {
                projectFormModal.style.display = 'flex';
                
                // Clear form fields for creating a new todo
                document.getElementById('title').value = "";
                document.getElementById('description').value = "";
                document.getElementById('dueDate').value = "";
                document.getElementById('priority').value = "medium";
                // reset checklist
                tempChecklist = [];
                renderChecklist();
                
                const confirmBtn = document.getElementById('ConfirmBtn');
                confirmBtn.textContent = "Create Todo";
                confirmBtn.onclick = (e) => {
                    e.preventDefault();
                    const title = document.getElementById('title').value;
                    const description = document.getElementById('description').value;
                    const dueDate = document.getElementById('dueDate').value;
                    const priority = document.getElementById('priority').value;
                    
                    if (title.trim() !== "") {
                        const newTodo = createTodo(title, description, dueDate, priority, false, tempChecklist.slice());
                        addTodoToProject(project, newTodo);
                        saveProjectsToStorage();
                        displayProjectTodos(project, parentContainer);
                        projectFormModal.style.display = 'none';
                    }
                };
                
                const closeForm = document.getElementById('CancelBtn');
                closeForm.onclick = () => {
                    projectFormModal.style.display = 'none';
                };
            }
        };
        
        parentContainer.appendChild(addTodoBtn);
        
        const todos = getTodosFromProject(project);

        const todosContainer = document.createElement("div");
        todosContainer.className = "todos-list";

        if (todos.length === 0) {
            const emptyMsg = document.createElement("p");
            emptyMsg.style.cssText = "text-align: center; color: var(--text-main); font-style: italic;";
            emptyMsg.textContent = "No todos yet. Click '+ Add Todo' to create one.";
            todosContainer.appendChild(emptyMsg);
        } else {
            todos.forEach(todo => {
                const todoCard = document.createElement("div");
                todoCard.className = "todo-card";
                todoCard.style.cssText = `
                    background-color: var(--bg-paper);
                    padding: 15px;
                    margin-bottom: 10px;
                    border-left: 4px solid ${todo.completed ? 'var(--accent-green)' : 'var(--accent-blue)'};
                    border-radius: 5px;
                    box-shadow: 0 2px 5px var(--shadow-color);
                `;
                
                todoCard.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div style="flex: 1;">
                            <h3 style="margin: 0 0 5px 0; ${todo.completed ? 'text-decoration: line-through; color: #999;' : ''}">${todo.title}</h3>
                            <p style="margin: 5px 0; color: var(--text-main);">${todo.description}</p>
                            <small style="color: #666;">📅 Due: ${todo.dueDate || 'N/A'} | ⚡ Priority: ${todo.priority} | ${todo.completed ? '✓ Completed' : '○ Pending'}</small>
                        </div>
                        <div style="display: flex; gap: 8px; margin-left: 10px;">
                            <button class="todo-edit" style="padding: 5px 10px; background-color: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">✎</button>
                            <button class="todo-complete" style="padding: 5px 10px; background-color: var(--accent-green); color: white; border: none; border-radius: 5px; cursor: pointer;">✓</button>
                            <button class="todo-delete" style="padding: 5px 10px; background-color: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer;">🗑️</button>
                        </div>
                    </div>
                `;

                const completeBtn = todoCard.querySelector('.todo-complete');
                const deleteBtn = todoCard.querySelector('.todo-delete');
                const editBtn = todoCard.querySelector('.todo-edit');

                editBtn.onclick = () => {
                    // open modal with todo data for editing
                    const projectFormModal = document.getElementById('projectFormModal');
                    if (!projectFormModal) return;
                    projectFormModal.style.display = 'flex';
                    currentTodo = todo;
                    // fill form
                    document.getElementById('title').value = todo.title;
                    document.getElementById('description').value = todo.description;
                    document.getElementById('dueDate').value = todo.dueDate || '';
                    document.getElementById('priority').value = todo.priority || 'medium';
                    tempChecklist = Array.isArray(todo.checklist) ? todo.checklist.slice() : [];
                    renderChecklist();

                    const confirmBtn = document.getElementById('ConfirmBtn');
                    confirmBtn.textContent = 'Update Todo';
                    confirmBtn.onclick = (e) => {
                        e.preventDefault();
                        const newTitle = document.getElementById('title').value;
                        const newDescription = document.getElementById('description').value;
                        const newDue = document.getElementById('dueDate').value;
                        const newPriority = document.getElementById('priority').value;
                        if (newTitle.trim() !== '') {
                            modifyTodo(todo, { title: newTitle, description: newDescription, dueDate: newDue, priority: newPriority, checklist: tempChecklist.slice() });
                            saveProjectsToStorage();
                            displayProjectTodos(project, parentContainer);
                            projectFormModal.style.display = 'none';
                            currentTodo = null;
                        }
                    };
                    const closeForm = document.getElementById('CancelBtn');
                    closeForm.onclick = () => { projectFormModal.style.display = 'none'; currentTodo = null; };
                };

                completeBtn.onclick = () => {
                    markTodoComplete(todo, !todo.completed);
                    saveProjectsToStorage();
                    displayProjectTodos(project, parentContainer);
                };

                deleteBtn.onclick = () => {
                    deleteTodoFromProject(project, todo.id);
                    saveProjectsToStorage();
                    displayProjectTodos(project, parentContainer);
                };

                todosContainer.appendChild(todoCard);
            });
        }

        parentContainer.appendChild(todosContainer);
    }

    // --- HANDLE FORM SUBMISSION FOR CREATING TODOS ---
    // (Handled via button click handlers in displayProjectTodos and createProjectItem)

    // --- ASSEMBLAGE ---
    containe.appendChild(addBtn);
    conta.appendChild(containe);
    conta.appendChild(container);
    content.appendChild(conta);
}