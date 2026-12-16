document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('imageDropZone');
    const fileInput = document.getElementById('propertyImage');
    const previewContainer = document.getElementById('imagePreviewContainer');
    const previewImage = document.getElementById('imagePreview');
    const removeImageBtn = document.getElementById('removeImageBtn');
    const removeImageFlag = document.getElementById('removeImageFlag');
    const feedback = document.getElementById('propertyImageFeedback');

    const propertyForm = document.getElementById('propertyForm');
    const titleInput = document.getElementById('propertyTitle');
    const titleFeedback = document.getElementById('propertyTitleFeedback');
    let titleCheckTimer = null;
    let isTitleUnique = true;
    const categorySelect = document.getElementById('propertyCategory');
    const statusSelect = document.getElementById('propertyStatus');
    const priceInput = document.getElementById('propertyPrice');
    const locationInput = document.getElementById('propertyLocation');
    const descriptionInput = document.getElementById('propertyDescription');
    const bedroomsInput = document.getElementById('propertyBedrooms');
    const areaInput = document.getElementById('propertyArea');
    
    if (!dropZone || !fileInput || !previewContainer || !previewImage) {
        return;
    }

    function setFieldValidity(element, isValid) {
        if (!element) {
            return true;
        }
        element.classList.toggle('is-valid', isValid);
        element.classList.toggle('is-invalid', !isValid);
        return isValid;
    }

    function validateTitleFormat(){
        const value = titleInput.value.trim();
        if(value.length === 0){
            if(titleFeedback){
                titleFeedback.textContent = 'Address is required.';
            }
            return setFieldValidity(titleInput, false);
        }
        if(!/^[A-ZÁÉÍÓÚÜÑ]/.test(value)){
            if(titleFeedback){
                titleFeedback.textContent = 'Address must start with an uppercase letter. ';
            }
            return setFieldValidity(titleInput, false);
        }
        if (!isTitleUnique){
            if(titleFeedback) {
                titleFeedback.textContent = 'A property with this address already exists. ';
            }
            return setFieldValidity(titleInput, false);
        }
        return setFieldValidity(titleInput, true);
    }

    async function checkTitleAvailability() {
        const value = titleInput.value.trim();
        if (!value || !/^[A-ZÁÉÍÓÚÜÑ]/.test(value)) {
            isTitleUnique = true;
            validateTitleFormat();
            return;
        }

        const excludeId = titleInput.dataset.propertyId || '';
        const params = new URLSearchParams({ title: value, excludeId });

        try {
            const response = await fetch(`/api/properties/check-title?${params.toString()}`);
            const data = await response.json();
            if (titleInput.value.trim() === value) {
                isTitleUnique = Boolean(data.available);
                validateTitleFormat();
            }
        } catch (err) {
            console.error('Error checking property title:', err);
        }
    }

    function validateCategory() {
        return setFieldValidity(categorySelect, categorySelect.value.trim() !== '');
    }

    function validateStatus() {
        return setFieldValidity(statusSelect, statusSelect.value.trim() !== '');
    }

    function validatePrice() {
        const value = Number(priceInput.value);
        const isValid = priceInput.value.trim() !== '' && !Number.isNaN(value) && value >= 1 && value <= 50000;
        return setFieldValidity(priceInput, isValid);
    }

    function validateLocation() {
        return setFieldValidity(locationInput, locationInput.value.trim().length > 0);
    }

    function validateDescription() {
        const length = descriptionInput.value.trim().length;
        return setFieldValidity(descriptionInput, length >= 20 && length <= 1000);
    }

    function validateBedrooms() {
        const raw = bedroomsInput.value.trim();
        const value = Number(raw);
        const isValid = raw !== '' && Number.isInteger(value) && value >= 0 && value <= 20;
        return setFieldValidity(bedroomsInput, isValid);
    }

    function validateArea() {
        const value = Number(areaInput.value);
        const isValid = areaInput.value.trim() !== '' && !Number.isNaN(value) && value >= 1 && value <= 5000;
        return setFieldValidity(areaInput, isValid);
    }

    function validateImage() {
        const hasNewFile = fileInput.files && fileInput.files.length > 0;
        const isRequiredOnCreate = fileInput.hasAttribute('required');
        const isValid = hasNewFile || !isRequiredOnCreate;

        if (!isValid && feedback) {
            feedback.textContent = 'Please upload a property image.';
        }
        dropZone.classList.toggle('border-danger', !isValid);
        dropZone.classList.toggle('border-secondary', isValid);

        return setFieldValidity(fileInput, isValid);
    }

    // Open the native file explorer when clicking on the drop zone
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // Accessibility: open file explorer with Enter or Space key
    dropZone.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            fileInput.click();
        }
    });

    // Read selected image with FileReader and show instant preview in the DOM
    function previewSelectedImage(file) {
        if (!file) {
            return;
        }


        if (!file.type.startsWith('image/')) {
            fileInput.value = '';
            fileInput.classList.remove('is-valid');
            fileInput.classList.add('is-invalid');
            dropZone.classList.add('border-danger');
            dropZone.classList.remove('border-secondary');
            if (feedback) {
                feedback.textContent = 'Please select a valid image file (JPG, PNG, WEBP).';
            }
            return;
        }

        fileInput.classList.remove('is-invalid');
        dropZone.classList.remove('border-danger');
        dropZone.classList.add('border-secondary');

        if (removeImageFlag) {
            removeImageFlag.value = 'false';
        }
        validateImage();

        const reader = new FileReader();
        reader.onload = (event) => {
            previewImage.src = event.target.result;
            previewContainer.classList.remove('d-none');
        };
        reader.readAsDataURL(file);
    }

    // Listen to file selection from the file explorer
    fileInput.addEventListener('change', () => {
        const selectedFile = fileInput.files[0];
        previewSelectedImage(selectedFile);
    });


    //Highlight dorp zone when dragging a file over it
    dropZone.addEventListener('dragover', (event) => {
        event.preventDefault();
        dropZone.classList.add('drag-over');
    });

    //Remove highlight when dragging leaves the drop zone
    dropZone.addEventListener('dragleave', () =>{
        dropZone.classList.remove('drag-over');
    });

    //Handle file dropped onto the drop zone
    dropZone.addEventListener('drop', (event) =>{
        event.preventDefault();
        dropZone.classList.remove('drag-over');

        const droppedFiles = event.dataTransfer.files;
        if(droppedFiles && droppedFiles.length >0){
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(droppedFiles[0]);
            fileInput.files = dataTransfer.files;
            previewSelectedImage(droppedFiles[0]);
        }
    });

    //Remove selected or existing image preview when clicking Remove button
    if(removeImageBtn) {
        removeImageBtn.addEventListener('click', () => {
            fileInput.value = '';
            previewImage.src = '';
            previewContainer.classList.add('d-none');
            if(removeImageFlag){
                removeImageFlag.value = 'true';
            }
            validateImage();
        });
    }
    // Real-time Bootstrap field validation
    if (titleInput) {
        titleInput.addEventListener('input', () => {
            isTitleUnique = true;
            validateTitleFormat();
            clearTimeout(titleCheckTimer);
            titleCheckTimer = setTimeout(checkTitleAvailability, 250);
        });
    }
    if (categorySelect) categorySelect.addEventListener('change', validateCategory);
    if (statusSelect) statusSelect.addEventListener('change', validateStatus);
    if (priceInput) priceInput.addEventListener('input', validatePrice);
    if (locationInput) locationInput.addEventListener('input', validateLocation);
    if (descriptionInput) descriptionInput.addEventListener('input', validateDescription);
    if (bedroomsInput) bedroomsInput.addEventListener('input', validateBedrooms);
    if (areaInput) areaInput.addEventListener('input', validateArea);

    // Validate all fields before submitting to server
    if (propertyForm) {
        propertyForm.addEventListener('submit', (event) => {
            const results = [
                validateTitleFormat(),
                validateCategory(),
                validateStatus(),
                validatePrice(),
                validateLocation(),
                validateDescription(),
                validateBedrooms(),
                validateArea(),
                validateImage()
            ];

            if (!results.every(Boolean)) {
                event.preventDefault();
                event.stopImmediatePropagation();
                const firstInvalid = propertyForm.querySelector('.is-invalid');
                if (firstInvalid) {
                    firstInvalid.focus();
                }
            }
        });
    }
});