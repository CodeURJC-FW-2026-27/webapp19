// Shared helpers for AJAX operations (classic script, plain global functions).

const GENERIC_ERROR = 'Something went wrong. Please try again later.';

// Shows or hides a spinner inside a button and disables/enables it.
function toggleButtonSpinner(button, isLoading) {
    if (!button) {
        return;
    }
    const existingSpinner = button.querySelector('.spinner-border');
    button.disabled = isLoading;

    if (isLoading && !existingSpinner) {
        const spinner = document.createElement('span');
        spinner.className = 'spinner-border spinner-border-sm me-2';
        spinner.setAttribute('role', 'status');

        const hiddenText = document.createElement('span');
        hiddenText.className = 'visually-hidden';
        hiddenText.textContent = 'Loading...';
        spinner.appendChild(hiddenText);

        button.prepend(spinner);
    } else if (!isLoading && existingSpinner) {
        existingSpinner.remove();
    }
}

// Shows the error modal with the given message.
function showErrorModal(message) {
    const modalElement = document.getElementById('errorModal');
    document.getElementById('errorModalMessage').textContent = message;
    bootstrap.Modal.getOrCreateInstance(modalElement).show();
}

// Sends the form with fetch. Returns { title, message, redirectUrl } or throws an Error.
async function sendForm(form) {
    // Multipart forms (file uploads) need FormData; the rest go urlencoded.
    const body = form.enctype === 'multipart/form-data'
        ? new FormData(form)
        : new URLSearchParams(new FormData(form));

    let response;
    let data;
    try {
        response = await fetch(form.getAttribute('action'), {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body
        });
        data = await response.json();
    } catch (error) {
        // Network failure or the body was not JSON.
        throw new Error(GENERIC_ERROR);
    }

    if (!response.ok) {
        throw new Error(data.error || GENERIC_ERROR);
    }
    return data;
}

// Sends the form while showing a spinner; onSuccess receives the server data.
// The button is disabled meanwhile, so the form cannot be sent twice.
async function submitFormAsync(form, onSuccess) {
    const submitButton = form.querySelector('[type="submit"]');
    toggleButtonSpinner(submitButton, true);

    try {
        const data = await sendForm(form);
        await onSuccess(data);
    } catch (error) {
        // The form is not touched, so the user can fix it and try again.
        showErrorModal(error.message);
    } finally {
        toggleButtonSpinner(submitButton, false);
    }
}
