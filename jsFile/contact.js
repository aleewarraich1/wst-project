// Contact form handler
document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('contact-form');
  const successMsg = document.getElementById('contact-success');
  const sendAnother = document.getElementById('btn-send-another');

  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name    = document.getElementById('c-name').value.trim();
    const email   = document.getElementById('c-email').value.trim();
    const subject = document.getElementById('c-subject').value;
    const message = document.getElementById('c-message').value.trim();

    if (!name || !email || !subject || !message) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    const messages = JSON.parse(localStorage.getItem('aiqr_contacts')) || [];
    messages.push({ name, email, subject, message, date: new Date().toLocaleString() });
    localStorage.setItem('aiqr_contacts', JSON.stringify(messages));

    form.style.display = 'none';
    if (successMsg) successMsg.classList.add('show');
    showToast('Message sent successfully!', 'success');
  });

  if (sendAnother) {
    sendAnother.addEventListener('click', function () {
      form.reset();
      form.style.display = '';
      if (successMsg) successMsg.classList.remove('show');
    });
  }
});
