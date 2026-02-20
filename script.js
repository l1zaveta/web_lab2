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
}