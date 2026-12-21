function showErrorModal(message) {
    const modalElement = document.getElementById('errorModal');
    const messageElement = document.getElementById('errorModalMessage');

    if (!modalElement || !messageElement) {
        return;
    }

    messageElement.textContent = message || 'An unexpected error occurred.';
    const errorModal = bootstrap.Modal.getOrCreateInstance(modalElement);
    errorModal.show();
}