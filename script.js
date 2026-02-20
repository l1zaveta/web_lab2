class TodoApp {
    constructor() {
        this.tasks = [];
        this.archivedTasks = [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.sortAscending = true;
        this.currentView = 'tasks'; 
        this.selectedDay = null;
        this.currentWeekStart = '2026-02-22'; 
        
        this.init();
    }

    init() {
        this.loadFromLocalStorage();
        this.createDOM();
        this.render();
        this.attachEvents();
    }

   
    getWeekDates() {
        const startDate = new Date(this.currentWeekStart);
        const weekDays = [];
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            weekDays.push(`${year}-${month}-${day}`);
        }
        
        return weekDays;
    }

    
    changeWeek(direction) {
        const currentDate = new Date(this.currentWeekStart);
        currentDate.setDate(currentDate.getDate() + (direction * 7));
        this.currentWeekStart = currentDate.toISOString().split('T')[0];
        
        
        this.updateWeekDays();
        
        
        this.selectedDay = null;
        
        
        const weekRange = this.formatWeekRange();
        this.showNotification(`📅 Неделя: ${weekRange}`);
        
        
        this.render();
    }

    
    getDayName(dateStr, short = false) {
        const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
        const daysShort = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
        const date = new Date(dateStr);
        const dayIndex = date.getDay(); 
        
        if (short) {
            return daysShort[dayIndex];
        }
        return days[dayIndex];
    }

    
    formatDateForDisplay(dateStr) {
        const date = new Date(dateStr);
        const month = date.toLocaleString('default', { month: 'short' });
        const day = date.getDate();
        return `${month} ${day}`;
    }

    
    formatWeekRange() {
        const weekDates = this.getWeekDates();
        const start = this.formatDateForDisplay(weekDates[0]);
        const end = this.formatDateForDisplay(weekDates[6]);
        return `${start} - ${end}`;
    }

    
    updateWeekDays() {
        const weekDates = this.getWeekDates();
        const dayNames = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
        const emojis = ['꩜', '𝜗ৎ', '❀', 'ꕤ', '𐦍', 'ଳ', '✿'];
        
        const weekRangeElement = document.querySelector('.week-range');
        if (weekRangeElement) {
            weekRangeElement.innerHTML = `📅 ${this.formatWeekRange()}`;
        }
        
        const dayItems = document.querySelectorAll('.day-item');
        weekDates.forEach((date, index) => {
            if (dayItems[index]) {
                const dayName = dayNames[index];
                const emoji = emojis[index];
                const displayDate = this.formatDateForDisplay(date);
                dayItems[index].innerHTML = `${emoji} ${dayName}: ${displayDate}`;
                dayItems[index].dataset.date = date;
            }
        });
    }
    createDOM() {
        const body = document.body;
        
        this.dashboard = document.createElement('div');
        this.dashboard.className = 'dashboard';

       
        const header = document.createElement('header');
        header.className = 'dashboard__header';
        header.innerHTML = `
            <h1 class="dashboard__title">daily dashboard</h1>
            <p class="dashboard__subtitle">organize your day, achieve your goals</p>
        `;

       
        const main = document.createElement('main');
        main.className = 'dashboard__main';

        
        const sidebar = document.createElement('aside');
        sidebar.className = 'sidebar';
        
        const weekDates = this.getWeekDates();
        const emojis = ['꩜', '𝜗ৎ', '❀', 'ꕤ', '𐦍', 'ଳ', '✿'];
        const dayNames = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
        
        sidebar.innerHTML = `
            <div class="week-overview">
                <h3 class="week-overview__title">ОБЗОР ТЕКУЩЕЙ НЕДЕЛИ</h3>
                <ul class="todo-list-menu">
                    <li class="todo-list-menu__item todo-list-menu__item--highlight" data-view="all">📋 TO DO LIST</li>
                    <li class="todo-list-menu__item week-navigation">
                        <button class="week-nav-btn prev-week">◀</button>
                        <span class="week-range">📅 ${this.formatWeekRange()}</span>
                        <button class="week-nav-btn next-week">▶</button>
                    </li>
                    ${weekDates.map((date, index) => `
                        <li class="todo-list-menu__item day-item" data-view="day" data-date="${date}">
                            ${emojis[index]} ${dayNames[index]}: ${this.formatDateForDisplay(date)}
                        </li>
                    `).join('')}
                </ul>
            </div>
            <div class="sidebar__archive" data-action="archive">📦 архив (${this.archivedTasks.length})</div>
        `;

        
        const content = document.createElement('div');
        content.className = 'content';

        
        const controls = document.createElement('div');
        controls.className = 'controls';
        controls.innerHTML = `
            <div class="search-box">
                <input type="text" class="search-box__input" placeholder="🔍 Найти задачу..." id="searchInput">
            </div>
            <select class="filter-select" id="filterSelect">
                <option value="all">Все задачи</option>
                <option value="completed">Завершенные</option>
                <option value="active">Активные</option>
            </select>
            <button class="sort-btn" id="sortBtn">Сортировать по дате</button>
        `;

        
        this.addForm = document.createElement('div');
        this.addForm.className = 'add-task';
        this.addForm.innerHTML = `
            <input type="text" class="add-task__input" placeholder="Новая задача..." id="newTaskInput">
            <input type="date" class="add-task__date" id="newTaskDate">
            <button class="add-task__btn" id="addTaskBtn">+ Добавить задачу</button>
        `;

        
        this.tasksContainer = document.createElement('div');
        this.tasksContainer.className = 'tasks-list';
        this.tasksContainer.id = 'tasksList';

        
        const footer = document.createElement('footer');
        footer.className = 'dashboard__footer';
        footer.innerHTML = 'Daily Dashboard — organize your life';

        
        content.appendChild(controls);
        content.appendChild(this.addForm);
        content.appendChild(this.tasksContainer);
        
        main.appendChild(sidebar);
        main.appendChild(content);
        
        this.dashboard.appendChild(header);
        this.dashboard.appendChild(main);
        this.dashboard.appendChild(footer);
        
        body.appendChild(this.dashboard);
    }

    attachEvents() {
        
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());
        
       
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.render();
        });
        
        
        document.getElementById('filterSelect').addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.render();
        });
        
        
        document.getElementById('sortBtn').addEventListener('click', () => {
            this.sortAscending = !this.sortAscending;
            this.sortTasks();
            this.render();
            document.getElementById('sortBtn').textContent = 
                this.sortAscending ? '📅 Sort by date (asc)' : '📅 Sort by date (desc)';
        });
        
        
        document.getElementById('newTaskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        
        document.querySelector('.prev-week')?.addEventListener('click', () => {
            this.changeWeek(-1);
        });

        document.querySelector('.next-week')?.addEventListener('click', () => {
            this.changeWeek(1);
        });

       
        document.querySelector('[data-view="all"]').addEventListener('click', () => {
           
            document.querySelectorAll('.todo-list-menu__item').forEach(i => {
                i.classList.remove('todo-list-menu__item--highlight');
            });
            document.querySelector('[data-view="all"]').classList.add('todo-list-menu__item--highlight');
            
            this.currentView = 'tasks';
            this.currentFilter = 'all';
            this.searchQuery = '';
            this.selectedDay = null;
            
            document.querySelector('.sidebar__archive').classList.remove('active');
            this.render();
            this.showNotification('Просмотр всех задач');
        });

       
        document.querySelectorAll('.day-item').forEach(item => {
            item.addEventListener('click', () => {
               
                document.querySelectorAll('.todo-list-menu__item').forEach(i => {
                    i.classList.remove('todo-list-menu__item--highlight');
                });
                item.classList.add('todo-list-menu__item--highlight');
                
                const date = item.dataset.date;
                this.currentView = 'tasks';
                this.selectedDay = date;
                this.currentFilter = 'all';
                
                document.querySelector('.sidebar__archive').classList.remove('active');
                this.render();
                
                const dayName = this.getDayName(date);
                this.showNotification(` ${dayName}`);
            });
        });

        
        const archive = document.querySelector('.sidebar__archive');
        if (archive) {
            archive.addEventListener('click', () => {
                this.currentView = 'archive';
                document.querySelector('.sidebar__archive').classList.add('active');
                
                
                document.querySelectorAll('.todo-list-menu__item').forEach(i => {
                    i.classList.remove('todo-list-menu__item--highlight');
                });
                
                this.render();
                this.showNotification('Просмотр архива');
            });
        }
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'view-notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #49a09d;
            color: white;
            padding: 10px 20px;
            border-radius: 10px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 2000);
    }
    addTask() {
        const input = document.getElementById('newTaskInput');
        const dateInput = document.getElementById('newTaskDate');
        
        const title = input.value.trim();
        let date = dateInput.value;
        
        if (!title) return;
        
        if (!date) {
            const today = new Date();
            date = today.toISOString().split('T')[0];
        }
        
        const task = {
            id: Date.now().toString(),
            title,
            date,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        this.tasks.push(task);
        this.saveToLocalStorage();
        this.render();
        
        input.value = '';
        dateInput.value = '';
        
        this.showNotification('Задача добавлена');
    }

    deleteTask(id) {
        const taskIndex = this.tasks.findIndex(task => task.id === id);
        if (taskIndex !== -1) {
            const [deletedTask] = this.tasks.splice(taskIndex, 1);
            this.archivedTasks.push(deletedTask);
            this.updateArchiveCount();
            this.saveToLocalStorage();
            this.render();
            this.showNotification('Задача отправлена в архив');
        }
    }

    restoreFromArchive(id) {
        const taskIndex = this.archivedTasks.findIndex(task => task.id === id);
        if (taskIndex !== -1) {
            const [restoredTask] = this.archivedTasks.splice(taskIndex, 1);
            this.tasks.push(restoredTask);
            this.updateArchiveCount();
            this.saveToLocalStorage();
            this.render();
            this.showNotification('Задача восстановлена');
        }
    }

    permanentDelete(id) {
        this.archivedTasks = this.archivedTasks.filter(task => task.id !== id);
        this.updateArchiveCount();
        this.saveToLocalStorage();
        this.render();
        this.showNotification('Задача удалена');
    }

    clearArchive() {
        if (confirm('Удалить навсегда?')) {
            this.archivedTasks = [];
            this.updateArchiveCount();
            this.saveToLocalStorage();
            this.render();
            this.showNotification('Архив очищен');
        }
    }

    updateArchiveCount() {
        const archiveEl = document.querySelector('.sidebar__archive');
        if (archiveEl) {
            archiveEl.innerHTML = `📦 архив (${this.archivedTasks.length})`;
        }
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveToLocalStorage();
            this.render();
        }
    }

    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        if (!taskElement) return;
        
        taskElement.classList.add('edit-mode');
        
        const contentDiv = taskElement.querySelector('.task-item__content');
        
        const titleInput = document.createElement('input');
        titleInput.type = 'text';
        titleInput.className = 'edit-input';
        titleInput.value = task.title;
        
        const dateInput = document.createElement('input');
        dateInput.type = 'date';
        dateInput.className = 'edit-date';
        dateInput.value = task.date;
        
        const saveBtn = document.createElement('button');
        saveBtn.className = 'task-item__btn task-item__btn--save';
        saveBtn.textContent = 'Сохранить';
        
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'task-item__btn task-item__btn--cancel';
        cancelBtn.textContent = 'Отменить';
        
        contentDiv.innerHTML = '';
        contentDiv.appendChild(titleInput);
        contentDiv.appendChild(dateInput);
        contentDiv.appendChild(saveBtn);
        contentDiv.appendChild(cancelBtn);
        
        saveBtn.onclick = () => {
            task.title = titleInput.value.trim() || task.title;
            task.date = dateInput.value || task.date;
            this.saveToLocalStorage();
            this.render();
            this.showNotification('Задача обновлена');
        };
        
        cancelBtn.onclick = () => this.render();
    }
    filterTasks() {
        if (this.currentView === 'archive') {
            return this.archivedTasks;
        }
        
        let filtered = [...this.tasks];
        
        if (this.selectedDay) {
            filtered = filtered.filter(task => task.date === this.selectedDay);
        }
        
        if (this.searchQuery) {
            filtered = filtered.filter(task => 
                task.title.toLowerCase().includes(this.searchQuery)
            );
        }
        
        switch(this.currentFilter) {
            case 'completed':
                filtered = filtered.filter(task => task.completed);
                break;
            case 'active':
                filtered = filtered.filter(task => !task.completed);
                break;
        }
        
        return filtered;
    }

    sortTasks() {
        if (this.currentView === 'archive') {
            this.archivedTasks.sort((a, b) => {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                return this.sortAscending ? dateA - dateB : dateB - dateA;
            });
        } else {
            this.tasks.sort((a, b) => {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                return this.sortAscending ? dateA - dateB : dateB - dateA;
            });
        }
    }

    render() {
        const tasks = this.filterTasks();
        
        if (this.currentView === 'archive') {
            this.renderArchiveView(tasks);
        } else {
            this.renderTasksView(tasks);
        }
    }

    renderTasksView(tasks) {
        this.tasksContainer.innerHTML = '';
        
        this.addForm.style.display = 'flex';
        document.querySelector('.controls').style.display = 'flex';
        
        if (tasks.length === 0) {
            let message = 'Задач не найдено';
            if (this.selectedDay) {
                const dayName = this.getDayName(this.selectedDay);
                message = ` Ничего не запланировано`;
            }
            this.tasksContainer.innerHTML = `<div style="text-align: center; padding: 40px; color: #868e96;">${message} Добавьте новое задание!</div>`;
            return;
        }
        
        tasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskElement.setAttribute('data-id', task.id);
            taskElement.setAttribute('draggable', 'true');
            
            taskElement.innerHTML = `
                <input type="checkbox" class="task-item__checkbox" ${task.completed ? 'checked' : ''}>
                <div class="task-item__content">
                    <div class="task-item__title">${task.title}</div>
                    <div class="task-item__date">📅 ${this.formatDateForDisplay(task.date)}</div>
                </div>
                <div class="task-item__actions">
                    <button class="task-item__btn task-item__btn--edit">Редактировать</button>
                    <button class="task-item__btn task-item__btn--delete">Удалить</button>
                </div>
            `;
            
            taskElement.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', task.id);
                taskElement.classList.add('dragging');
            });
            
            taskElement.addEventListener('dragend', () => {
                taskElement.classList.remove('dragging');
            });
            
            taskElement.addEventListener('dragover', (e) => {
                e.preventDefault();
            });
            
            taskElement.addEventListener('drop', (e) => {
                e.preventDefault();
                const draggedId = e.dataTransfer.getData('text/plain');
                const targetId = task.id;
                
                if (draggedId === targetId) return;
                
                const draggedIndex = this.tasks.findIndex(t => t.id === draggedId);
                const targetIndex = this.tasks.findIndex(t => t.id === targetId);
                
                const [draggedTask] = this.tasks.splice(draggedIndex, 1);
                this.tasks.splice(targetIndex, 0, draggedTask);
                
                this.saveToLocalStorage();
                this.render();
            });
            
            const checkbox = taskElement.querySelector('.task-item__checkbox');
            checkbox.addEventListener('change', () => this.toggleTask(task.id));
            
            const editBtn = taskElement.querySelector('.task-item__btn--edit');
            editBtn.addEventListener('click', () => this.editTask(task.id));
            
            const deleteBtn = taskElement.querySelector('.task-item__btn--delete');
            deleteBtn.addEventListener('click', () => this.deleteTask(task.id));
            
            this.tasksContainer.appendChild(taskElement);
        });
    }

    renderArchiveView(archivedTasks) {
        this.tasksContainer.innerHTML = '';
        
        this.addForm.style.display = 'none';
        document.querySelector('.controls').style.display = 'none';
        
        const archiveHeader = document.createElement('div');
        archiveHeader.className = 'archive-view';
        archiveHeader.innerHTML = `
            <div class="archive-view__title">
                <h3>📦 архив</h3>
                ${archivedTasks.length > 0 ? '<button class="archive-view__clear">Очистить архив</button>' : ''}
            </div>
        `;
        this.tasksContainer.appendChild(archiveHeader);
        
        if (archivedTasks.length === 0) {
            this.tasksContainer.innerHTML += '<div style="text-align: center; padding: 40px; color: #868e96;">Архив пуст.</div>';
            return;
        }
        
        const clearBtn = archiveHeader.querySelector('.archive-view__clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearArchive());
        }
        
        archivedTasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = 'task-item';
            taskElement.setAttribute('data-id', task.id);
            
            taskElement.innerHTML = `
                <div style="opacity: 0.5; margin-right: 10px;">📦</div>
                <div class="task-item__content">
                    <div class="task-item__title">${task.title}</div>
                    <div class="task-item__date">📅 ${this.formatDateForDisplay(task.date)}</div>
                </div>
                <div class="task-item__actions">
                    <button class="task-item__btn task-item__btn--restore">↩️ Восстановить</button>
                    <button class="task-item__btn task-item__btn--delete-permanent">🗑️ Удалить</button>
                </div>
            `;
            
            const restoreBtn = taskElement.querySelector('.task-item__btn--restore');
            restoreBtn.addEventListener('click', () => this.restoreFromArchive(task.id));
            
            const deleteBtn = taskElement.querySelector('.task-item__btn--delete-permanent');
            deleteBtn.addEventListener('click', () => this.permanentDelete(task.id));
            
            this.tasksContainer.appendChild(taskElement);
        });
    }

    saveToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        localStorage.setItem('archivedTasks', JSON.stringify(this.archivedTasks));
        localStorage.setItem('currentWeekStart', this.currentWeekStart);
    }

    loadFromLocalStorage() {
        const savedTasks = localStorage.getItem('tasks');
        const savedArchive = localStorage.getItem('archivedTasks');
        const savedWeekStart = localStorage.getItem('currentWeekStart');
        
        if (savedWeekStart) {
            this.currentWeekStart = savedWeekStart;
        }
        
        if (savedTasks) {
            try {
                this.tasks = JSON.parse(savedTasks);
            } catch (e) {
                this.tasks = [];
            }
        } else {
            
            this.tasks = [
                { id: '1', title: 'Добавить правки', date: '2026-02-22', completed: false },
                { id: '2', title: 'Полить цветы', date: '2026-02-23', completed: true },
                { id: '3', title: 'Созвон', date: '2026-02-24', completed: false },
                { id: '4', title: 'Отдых', date: '2026-02-26', completed: false },
                { id: '5', title: 'Выходной', date: '2026-02-28', completed: false }
            ];
        }
        
        if (savedArchive) {
            try {
                this.archivedTasks = JSON.parse(savedArchive);
            } catch (e) {
                this.archivedTasks = [];
            }
        } else {
            this.archivedTasks = [];
        }
    }
}
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .week-navigation {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 5px !important;
    }
    
    .week-nav-btn {
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        padding: 5px 10px;
        border-radius: 5px;
        transition: all 0.3s;
    }
    
    .week-nav-btn:hover {
        background: rgba(0,0,0,0.1);
    }
    
    .week-range {
        flex: 1;
        text-align: center;
        font-weight: 500;
    }
`;
document.head.appendChild(style);


document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});