class Calendar {
    constructor() {
        this.date = new Date();
        this.currentMonth = this.date.getMonth();
        this.currentYear = this.date.getFullYear();
        this.selectedDate = this.date;
        this.events = this.loadEvents();
        
        this.initializeElements();
        this.addEventListeners();
        this.renderCalendar();
        this.displayTodayEvents();
    }
    
    initializeElements() {
        this.monthYearElement = document.getElementById('monthYear');
        this.calendarDaysElement = document.getElementById('calendarDays');
        this.prevMonthButton = document.getElementById('prevMonth');
        this.nextMonthButton = document.getElementById('nextMonth');
        this.addEventButton = document.getElementById('addEvent');
        this.eventDateInput = document.getElementById('eventDate');
        this.eventTitleInput = document.getElementById('eventTitle');
        this.eventDescriptionInput = document.getElementById('eventDescription');
        this.todayEventsElement = document.getElementById('todayEvents');
    }
    
    addEventListeners() {
        this.prevMonthButton.addEventListener('click', () => this.changeMonth(-1));
        this.nextMonthButton.addEventListener('click', () => this.changeMonth(1));
        this.addEventButton.addEventListener('click', () => this.addEvent());
    }
    
    changeMonth(direction) {
        this.currentMonth += direction;
        
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        } else if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        
        this.renderCalendar();
    }
    
    renderCalendar() {
        const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
        const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
        const daysInPrevMonth = new Date(this.currentYear, this.currentMonth, 0).getDate();
        
        const monthNames = ['জানুয়ারী', 'ফেব্রুয়ারী', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
        this.monthYearElement.textContent = `${monthNames[this.currentMonth]} ${this.currentYear}`;
        
        let calendarHTML = '';
        
        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            calendarHTML += this.createDayElement(day, 'prev-month');
        }
        
        // Current month days
        for (let day = 1; day <= daysInMonth; day++) {
            const isToday = this.isToday(day, this.currentMonth, this.currentYear);
            const isSelected = this.isSelected(day, this.currentMonth, this.currentYear);
            const hasEvent = this.hasEvent(day, this.currentMonth, this.currentYear);
            
            let className = 'calendar-day';
            if (isToday) className += ' today';
            if (isSelected) className += ' selected';
            
            calendarHTML += this.createDayElement(day, className, hasEvent);
        }
        
        // Next month days
        const totalDays = 42; // 6 rows * 7 days
        const remainingDays = totalDays - (firstDay + daysInMonth);
        for (let day = 1; day <= remainingDays; day++) {
            calendarHTML += this.createDayElement(day, 'next-month');
        }
        
        this.calendarDaysElement.innerHTML = calendarHTML;
        
        // Add click listeners to day elements
        document.querySelectorAll('.calendar-day').forEach(dayElement => {
            dayElement.addEventListener('click', () => {
                const day = parseInt(dayElement.dataset.day);
                const month = parseInt(dayElement.dataset.month);
                const year = parseInt(dayElement.dataset.year);
                this.selectDate(day, month, year);
            });
        });
    }
    
    createDayElement(day, className, hasEvent = false) {
        let month = this.currentMonth;
        let year = this.currentYear;
        
        if (className.includes('prev-month')) {
            month = this.currentMonth - 1;
            if (month < 0) {
                month = 11;
                year = this.currentYear - 1;
            }
        } else if (className.includes('next-month')) {
            month = this.currentMonth + 1;
            if (month > 11) {
                month = 0;
                year = this.currentYear + 1;
            }
        }
        
        const eventIndicator = hasEvent ? '<span class="event-indicator"></span>' : '';
        
        return `
            <div class="${className}" data-day="${day}" data-month="${month}" data-year="${year}">
                ${day}${eventIndicator}
            </div>
        `;
    }
    
    isToday(day, month, year) {
        const today = new Date();
        return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
    }
    
    isSelected(day, month, year) {
        return day === this.selectedDate.getDate() && 
               month === this.selectedDate.getMonth() && 
               year === this.selectedDate.getFullYear();
    }
    
    selectDate(day, month, year) {
        this.selectedDate = new Date(year, month, day);
        this.renderCalendar();
        this.displayTodayEvents();
        
        // Set the date input value
        const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        this.eventDateInput.value = formattedDate;
    }
    
    addEvent() {
        const date = this.eventDateInput.value;
        const title = this.eventTitleInput.value.trim();
        const description = this.eventDescriptionInput.value.trim();
        
        if (!date || !title) {
            alert('দয়া করে তারিখ এবং শিরোনাম দিন');
            return;
        }
        
        if (!this.events[date]) {
            this.events[date] = [];
        }
        
        this.events[date].push({
            title: title,
            description: description,
            id: Date.now()
        });
        
        this.saveEvents();
        this.renderCalendar();
        this.displayTodayEvents();
        
        // Clear inputs
        this.eventTitleInput.value = '';
        this.eventDescriptionInput.value = '';
        
        alert('ইভেন্ট সফলভাবে যোগ করা হয়েছে!');
    }
    
    hasEvent(day, month, year) {
        const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return this.events[date] && this.events[date].length > 0;
    }
    
    displayTodayEvents() {
        const today = this.selectedDate;
        const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        
        const events = this.events[dateString] || [];
        
        if (events.length === 0) {
            this.todayEventsElement.innerHTML = '<p>কোন ইভেন্ট নেই</p>';
            return;
        }
        
        let eventsHTML = '';
        events.forEach(event => {
            eventsHTML += `
                <div class="event-item">
                    <h5>${event.title}</h5>
                    <p>${event.description || 'কোন বিবরণ নেই'}</p>
                    <div class="event-date">${dateString}</div>
                </div>
            `;
        });
        
        this.todayEventsElement.innerHTML = eventsHTML;
    }
    
    loadEvents() {
        const savedEvents = localStorage.getItem('calendarEvents');
        return savedEvents ? JSON.parse(savedEvents) : {};
    }
    
    saveEvents() {
        localStorage.setItem('calendarEvents', JSON.stringify(this.events));
    }
}

// Initialize calendar when page loads
document.addEventListener('DOMContentLoaded', () => {
    new Calendar();
});