document.addEventListener('DOMContentLoaded', () => {
    const confirmBtn = document.getElementById('confirmDeletePropertyBtn');
    const modalElement = document.getElementById('deletePropertyModal');

    if (!confirmBtn || !modalElement) {
        return;
    }

    confirmBtn.addEventListener('click', async () => {
        const propertyId = confirmBtn.dataset.propertyId;
        if (!propertyId) {
            return;
        }

        toggleButtonSpinner(confirmBtn, true);

        try {
            const response = await fetch(`/property/${propertyId}/delete`, {
                method: 'POST'
            });
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'An error occurred while deleting the property.');
            }

            window.location.href = '/';
        } catch (err) {
            console.error('Error deleting property:', err);
            const errorMessage = err.message || 'An error occurred while deleting the property.';
            const confirmModal = bootstrap.Modal.getOrCreateInstance(modalElement);
            modalElement.addEventListener('hidden.bs.modal', () => {
                showErrorModal(errorMessage);
            }, { once: true });
            confirmModal.hide();
        } finally {
            toggleButtonSpinner(confirmBtn, false);
        }
    });
});
