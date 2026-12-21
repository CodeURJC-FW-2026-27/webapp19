const GENERIC_ERROR = 'Something went wrong. Please try again later.';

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

async function sendForm(form) {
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
        throw new Error(GENERIC_ERROR);
    }

    if (!response.ok) {
        throw new Error(data.error || data.message || GENERIC_ERROR);
    }
    return data;
}

async function submitFormAsync(form, onSuccess) {
    const submitButton = form.querySelector('[type="submit"]');
    toggleButtonSpinner(submitButton, true);

    try {
        const data = await sendForm(form);
        await onSuccess(data);
    } catch (error) {
        showErrorModal(error.message);
    } finally {
        toggleButtonSpinner(submitButton, false);
    }
}
