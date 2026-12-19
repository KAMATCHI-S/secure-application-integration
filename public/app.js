const list = document.getElementById('list');
const form = document.getElementById('appForm');
const statusEl = document.getElementById('status');

async function loadInternships() {
  const res = await fetch('/api/internships');
  const { data } = await res.json();
  list.textContent = '';
  data.forEach((i) => {
    const card = document.createElement('div');
    const h = document.createElement('h3');
    h.textContent = `${i.title} - ${i.company}`;
    const btn = document.createElement('button');
    btn.textContent = 'Apply';
    btn.addEventListener('click', () => {
      form.hidden = false;
      document.getElementById('internshipId').value = i.id;
      document.getElementById('formTitle').textContent = `Apply: ${i.title}`;
      statusEl.textContent = '';
    });
    card.append(h, btn);
    list.appendChild(card);
  });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      internship_id: Number(document.getElementById('internshipId').value),
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      message: document.getElementById('message').value
    })
  });
  const data = await res.json();
  if (res.ok) {
    statusEl.textContent = 'Applied successfully!';
    form.reset();
  } else {
    statusEl.textContent = data.errors.join(', ');
  }
});

loadInternships();