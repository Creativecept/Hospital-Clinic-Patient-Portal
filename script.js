/* State and reusable utilities */
const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const e = escapeHTML;
const modal = $('#modal');
let appointments = initialAppointments.map((item) => ({ ...item }));
const requests = new Set();
let noticeTimer;

function notify(message) {
  $('#notice').textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('#notice').textContent = ''; }, 5500);
}

function openDialog(title, content) {
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = content;
  if (!modal.open) modal.showModal();
}

const actionIcons = {
  book: 'calendar_add_on',
  reschedule: 'edit_calendar',
  appointment: 'visibility',
  call: 'videocam',
  refill: 'refresh',
  'rx-details': 'info',
  'confirm-refill': 'check',
  reset: 'restart_alt'
};

function button(label, action, id, primary = false, disabled = false) {
  const symbol = actionIcons[action];
  const icon = symbol
    ? `<span class="material-symbols-outlined" aria-hidden="true">${symbol}</span>`
    : '';
  return `<button type="button" class="btn ${primary ? 'btn-primary' : 'btn-outline'}"
    data-action="${action}" data-id="${id}" ${disabled ? 'disabled' : ''}>${icon}<span>${e(label)}</span></button>`;
}

function detail(icon, value) {
  return `<div class="detail-item"><span aria-hidden="true">${icon}</span><span>${e(value)}</span></div>`;
}

/* Data-driven appointment and prescription components */
function appointmentCard(item) {
  const upcoming = item.status === 'Upcoming';
  return `
    <article class="appointment-card ${upcoming ? 'upcoming' : ''}">
      <div class="card-header">
        <div class="doctor-info">
          <div class="doctor-avatar"><img src="${e(item.avatar)}" alt=""></div>
          <div><h4>${e(item.doctor)}</h4><p class="specialty">${e(item.specialty)}</p></div>
        </div>
        <span class="badge ${upcoming ? 'badge-green' : 'badge-gray'}">${e(item.status)}</span>
      </div>
      <div class="appointment-details">
        ${detail('<span class="material-symbols-outlined" aria-hidden="true">calendar_month</span>', item.date)}
        ${detail('<span class="material-symbols-outlined" aria-hidden="true">schedule</span>', item.time)}
        ${item.location ? detail(item.location === 'Virtual Consultation' ? '<span class="material-symbols-outlined" aria-hidden="true">videocam</span>' : '<span class="material-symbols-outlined" aria-hidden="true">location_on</span>', item.location) : ''}
      </div>
      <div class="card-actions">
        ${button(upcoming ? (item.location === 'Virtual Consultation' ? 'Join Call' : 'View Details') : 'View Summary', upcoming && item.location === 'Virtual Consultation' ? 'call' : 'appointment', item.id, upcoming)}
        ${upcoming ? button('Reschedule', 'reschedule', item.id) : ''}
      </div>
    </article>`;
}

function prescriptionCard(item) {
  const expiring = item.status === 'Expiring';
  return `
    <article class="prescription-card ${expiring ? 'expiring' : 'active'}">
      <div class="prescription-header">
        <div class="pill-icon ${expiring ? 'yellow' : 'green'}" aria-hidden="true"><span class="material-symbols-outlined" aria-hidden="true">medication</span></div>
        <span class="badge ${expiring ? 'badge-yellow' : 'badge-green'}">${e(item.status)}</span>
      </div>
      <div class="prescription-content">
        <h4>${e(item.name)}</h4>
        <p class="dosage">${e(item.dosage)}</p>
        <div class="prescription-info">
          ${detail('<span class="material-symbols-outlined" aria-hidden="true">stethoscope</span>', item.doctor)}
          ${detail('<span class="material-symbols-outlined" aria-hidden="true">calendar_month</span>', item.period)}
        </div>
        <div class="instructions"><span aria-hidden="true"><span class="material-symbols-outlined" aria-hidden="true">info</span></span><p>${e(item.instructions)}</p></div>
        <div class="progress-section">
          <div class="progress-label"><span>Progress</span><span>${item.progress}%</span></div>
          <div class="progress-bar" role="progressbar" aria-label="Sample prescription progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${item.progress}">
            <div class="progress-fill" style="width: ${item.progress}%"></div>
          </div>
        </div>
        <div class="refills"><span class="material-symbols-outlined" aria-hidden="true">refresh</span> ${item.refills} refills left</div>
      </div>
      <div class="card-actions">
        ${button(requests.has(item.id) ? 'Requested' : item.refills ? 'Refill' : 'Request review', 'refill', item.id, true, requests.has(item.id))}
        ${button('Details', 'rx-details', item.id)}
      </div>
    </article>`;
}

function render() {
  const upcoming = appointments.filter((item) => item.status === 'Upcoming');
  $('#upcoming-count').textContent = upcoming.length;
  $('#upcoming').innerHTML = upcoming.map(appointmentCard).join('');
  $('#past').innerHTML = appointments.filter((item) => item.status === 'Completed').map(appointmentCard).join('') + `
    <article class="new-appointment-card">
      <div class="icon-circle" aria-hidden="true"><span class="material-symbols-outlined" aria-hidden="true">calendar_month</span></div>
      <h4>Book New Appointment</h4>
      <p>Schedule your next visit with our healthcare providers</p>
      ${button('Schedule Now', 'book', 0, true)}
    </article>`;
  $('#prescriptions').innerHTML = prescriptions.map(prescriptionCard).join('');
}

/* Appointment forms: local simulation only */
function appointmentForm(item) {
  const providers = initialAppointments.map((record) => `<option value="${record.id}">${e(record.doctor)} — ${e(record.specialty)}</option>`).join('');
  openDialog(item ? 'Reschedule appointment' : 'Book appointment', `
    <p class="demo-note">Demo only. No appointment is sent to a clinic or confirmed by a provider.</p>
    <form id="appointment-form">
      ${item ? `<p>${e(item.doctor)}</p>` : `<label>Provider<select name="provider" required>${providers}</select></label>`}
      <label>Date<input name="date" type="date" required></label>
      <label>Time<input name="time" type="time" required></label>
      ${item ? '' : '<label>Visit type<select name="location"><option>In-person — room not assigned</option><option>Virtual Consultation</option></select></label>'}
      <button class="btn btn-primary" type="submit">Save demo appointment</button>
    </form>`);
  const form = $('#appointment-form');
  const now = new Date();
  form.elements.date.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const date = new Date(`${data.get('date')}T${data.get('time')}`);
    if (date <= new Date()) { notify('Choose a future date and time.'); return; }
    const changes = {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    };
    if (item) Object.assign(item, changes);
    else {
      const provider = initialAppointments.find((record) => record.id === Number(data.get('provider')));
      appointments.push({ ...provider, ...changes, id: Math.max(...appointments.map((record) => record.id)) + 1, location: data.get('location'), status: 'Upcoming' });
    }
    modal.close();
    render();
    notify('Demo appointment saved for this session.');
  });
}

/* Medical record filters and safe sample exports */
function filterRecords() {
  const query = $('#record-search').value.trim().toLowerCase();
  const type = $('#record-type').value;
  const records = [...document.querySelectorAll('.timeline-item')];
  records.forEach((record) => {
    record.hidden = !(record.textContent.toLowerCase().includes(query) && (!type || record.dataset.type === type));
  });
  $('#record-count').textContent = `${records.filter((record) => !record.hidden).length} of ${records.length} records shown`;
}

function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* Delegated actions */
document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const action = control.dataset.action;
  const id = Number(control.dataset.id);
  const appointment = appointments.find((item) => item.id === id);
  const rx = prescriptions.find((item) => item.id === id);
  switch (action) {
    case 'book': appointmentForm(); break;
    case 'reschedule': appointmentForm(appointment); break;
    case 'appointment':
      openDialog('Appointment details', `<h3>${e(appointment.doctor)}</h3><p>${e(appointment.specialty)}</p><p>${e(appointment.date)} · ${e(appointment.time)}</p><p>${e(appointment.location || 'Location not supplied')}</p><p>${e(appointment.status)}</p><p class="demo-note">No additional consultation summary was supplied.</p>`);
      break;
    case 'call': openDialog('Virtual consultation', '<p>This is a demonstration. No video meeting or provider connection is available.</p>'); break;
    case 'rx-details':
      openDialog(rx.name, `<p>${e(rx.dosage)}</p><p>${e(rx.doctor)}</p><p>${e(rx.period)}</p><p>${e(rx.instructions)}</p><p>${rx.refills} refills left</p><p class="demo-note">Historical sample information, not current medication advice.</p>`);
      break;
    case 'refill':
      openDialog('Demo refill request', `<p>${e(rx.name)} · ${rx.refills} refills left</p><p>${rx.refills ? 'Record a simulated request?' : 'No refills remain in the sample. Simulate a request for prescriber review instead.'}</p><p class="demo-note">No prescription is issued, changed or sent.</p>${button('Confirm demo request', 'confirm-refill', id, true)}`);
      break;
    case 'confirm-refill': requests.add(id); modal.close(); render(); notify('Demo request recorded locally. No pharmacy contacted.'); break;
    case 'download-rx':
      downloadText('sample-prescriptions.txt', 'DEMO HISTORICAL RECORDS — NOT A PRESCRIPTION\n\n' + prescriptions.map((item) => Object.entries(item).map(([key, value]) => `${key}: ${value}`).join('\n')).join('\n\n'));
      break;
    case 'export-history':
      downloadText('sample-medical-history.txt', 'DEMO HISTORICAL RECORDS\n\n' + [...document.querySelectorAll('.timeline-item:not([hidden])')].map((record) => record.textContent.trim().replace(/\s+/g, ' ')).join('\n\n'));
      break;
    case 'document': openDialog('Document unavailable', '<p>The original design includes a filename only. No actual PDF was supplied, so there is no clinical document to download.</p>'); break;
    case 'notifications': openDialog('Notifications', `<p>${appointments.filter((item) => item.status === 'Upcoming').length} sample upcoming appointments.</p><p>${prescriptions.filter((item) => item.status === 'Expiring').length} sample expiring prescription.</p><p>Historical demo data only.</p>`); break;
    case 'settings': openDialog('Portal settings', '<p>Changes are held in memory for this demo and are not stored as medical records.</p>' + button('Restore original demo', 'reset', 0)); break;
    case 'reset': appointments = initialAppointments.map((item) => ({ ...item })); requests.clear(); $('#record-search').value = ''; $('#record-type').value = ''; modal.close(); render(); filterRecords(); notify('Original demo restored.'); break;
    case 'session': openDialog('Demo session', '<p>No authentication service is connected. You can reset the demo from Settings.</p>'); break;
  }
});

$('#close-modal').addEventListener('click', () => modal.close());
$('#record-search').addEventListener('input', filterRecords);
$('#record-type').addEventListener('change', filterRecords);
render();
filterRecords();
