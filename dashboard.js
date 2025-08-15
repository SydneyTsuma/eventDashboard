document.addEventListener('DOMContentLoaded', () => {
    const eventsTable = document.getElementById('events-table');
    const registrationForm = document.getElementById('registration-form');
    const registrationMessage = document.getElementById('registration-message');
    const confirmationMessage = document.getElementById('confirmation-message');
    const nameInput = document.getElementById('name');

    // Function to load data from localStorage
    function loadEvents() {
        const eventsData = localStorage.getItem('events');
        if (eventsData) {
            const events = JSON.parse(eventsData);
            events.forEach(event => {
                const row = eventsTable.querySelector(`tr[data-event="${event.name}"]`);
                if (row) {
                    const slotsCell = row.querySelector('.slots');
                    const registerBtn = row.querySelector('.register-btn');
                    slotsCell.textContent = event.slots;
                    if (event.slots <= 0) {
                        registerBtn.disabled = true;
                        registerBtn.textContent = 'Fully Booked';
                    }
                }
            });
        }
    }

    // Function to save data to localStorage
    function saveEvents() {
        const events = [];
        const rows = eventsTable.querySelectorAll('tbody tr');
        rows.forEach(row => {
            const eventName = row.dataset.event;
            const slots = parseInt(row.querySelector('.slots').textContent);
            events.push({ name: eventName, slots: slots });
        });
        localStorage.setItem('events', JSON.stringify(events));
    }

    // Event listener for the "Register" buttons in the table
    eventsTable.addEventListener('click', (e) => {
        if (e.target.classList.contains('register-btn')) {
            const row = e.target.closest('tr');
            const eventName = row.dataset.event;

            // Scroll to the registration form section
            registrationForm.scrollIntoView({ behavior: 'smooth' });

            // Set the selected event in the dropdown
            document.getElementById('event-select').value = eventName;

            // Focus on the name input field
            nameInput.focus();
        }
    });

    // Clear data button event listener
    document.getElementById('clear-data-btn').addEventListener('click', () => {
        localStorage.clear();
        alert('All stored data has been cleared!');
        window.location.reload();
    });

    // Event listener for the form submission
    registrationForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('name');
        const studentIdInput = document.getElementById('student-id');
        const eventSelect = document.getElementById('event-select');
        const selectedEvent = eventSelect.value;
        const eventRow = eventsTable.querySelector(`tr[data-event="${selectedEvent}"]`);
        const slotsCell = eventRow.querySelector('.slots');

        // Form validation
        if (nameInput.value === '' || studentIdInput.value === '' || eventSelect.value === '') {
            confirmationMessage.textContent = 'Please fill out all fields.';
            confirmationMessage.classList.add('error-message');
            confirmationMessage.classList.remove('success-message');
            return;
        }

        // Validate Student ID format
        const studentIdPattern = /^[A-Za-z0-9]+$/;
        if (!studentIdPattern.test(studentIdInput.value)) {
            confirmationMessage.textContent = 'Invalid Student ID format.';
            confirmationMessage.classList.add('error-message');
            confirmationMessage.classList.remove('success-message');
            return;
        }

        // Decrease slot count for the selected event
        let slots = parseInt(slotsCell.textContent);
        if (slots > 0) {
            slots--;
            slotsCell.textContent = slots;
            saveEvents(); // Save the updated slot count

            // Update the button if slots are fully booked
            if (slots === 0) {
                eventRow.querySelector('.register-btn').disabled = true;
                eventRow.querySelector('.register-btn').textContent = 'Fully Booked';
            }

            // Display success confirmation message
            const name = nameInput.value;
            const studentId = studentIdInput.value;
            confirmationMessage.innerHTML = `
                <p><strong>Registration Confirmed!</strong></p>
                <p>Name: ${name}</p>
                <p>Student ID: ${studentId}</p>
                <p>Event: ${selectedEvent}</p>
            `;
            confirmationMessage.classList.add('success-message');
            confirmationMessage.classList.remove('error-message');
        } else {
            confirmationMessage.textContent = 'Sorry, this event is now fully booked.';
            confirmationMessage.classList.add('error-message');
            confirmationMessage.classList.remove('success-message');
        }

        // Optional: clear the form after submission
        registrationForm.reset();
    });

    // Initial load of events from localStorage
    loadEvents();
});