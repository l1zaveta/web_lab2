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
}