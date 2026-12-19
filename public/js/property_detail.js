// Diálogo para errores del servidor
function showErrorDialog(message) {
    const dialog = document.createElement("div");
    dialog.className = "alert alert-danger position-fixed top-0 start-50 translate-middle-x mt-3";
    dialog.style.zIndex = 1080;
    dialog.innerHTML = `
        <p class="mb-2"></p>
        <button class="btn btn-secondary btn-sm" onclick="this.parentElement.remove()">Cerrar</button>`;
    dialog.querySelector("p").textContent = message;
    document.body.appendChild(dialog);
}

async function createReview(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const propertyId = form.getAttribute("action").split("/")[2];

    const author = document.getElementById("reviewAuthor").value.trim();
    const date = document.getElementById("reviewDate").value.trim();
    const rating = document.getElementById("reviewRating").value;
    const comment = document.getElementById("reviewComment").value.trim();

    // Validación de formato: el mensaje se muestra debajo del campo en rojo
    const errors = {};
    if (author.length < 2 || author.length > 50) {
        errors.reviewAuthor = "The author name must be between 2 and 50 characters.";
    }
    if (!date || Number.isNaN(Date.parse(date))) {
        errors.reviewDate = "Please provide a valid date.";
    }
    if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
        errors.reviewRating = "Rating must be a number between 1 and 5.";
    }
    if (comment.length < 5 || comment.length > 500) {
        errors.reviewComment = "The review text must be between 5 and 500 characters.";
    }

    // Quitamos los avisos anteriores y pintamos los nuevos
    form.querySelectorAll(".field-error").forEach(error => error.remove());
    for (const [fieldId, message] of Object.entries(errors)) {
        const warning = document.createElement("div");
        warning.className = "field-error text-danger small mt-1";
        warning.textContent = message;
        document.getElementById(fieldId).insertAdjacentElement("afterend", warning);
    }
    if (Object.keys(errors).length > 0) return false;

    try {
        const response = await fetch(`/property/${propertyId}/review`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ author, date, rating, comment }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
            form.reset();
            document.getElementById("noReviews")?.remove();

            let stars = "";
            for (let i = 1; i <= 5; i++) {
                stars += `<i class="bi bi-star${i <= result.review.rating ? "-fill" : ""}"></i>`;
            }

            // Creamos la reseña para que se vea en la pagina
            const newReview = document.createElement("div");
            newReview.className = "card mb-3";
            newReview.innerHTML = `
                        <div class="card-body p-2 p-md-3">
                            <div class="d-flex flex-wrap justify-content-start align-items-center mb-2">
                                <h6 class="fw-bold mb-0"></h6>
                                <small class="text-warning ms-1">${stars}</small>
                            </div>
                            <small class="text-muted text-start d-block mb-0 w-100 mt-1"></small>
                            <p class="card-text small text-muted"></p>
                            <div class="d-flex flex-nowrap">
                                <a class="btn btn-sm btn-outline-secondary"
                                    href="/property/${propertyId}/review/${result.review._id}/edit">Edit</a>
                                <form action="/property/${propertyId}/review/${result.review._id}/delete" method="POST"
                                    class="d-inline">
                                    <button class="btn btn-sm btn-outline-danger ms-1" type="submit">Delete</button>
                                </form>
                            </div>
                        </div>
          `;
            // El texto del usuario se inserta con textContent para que no se interprete como HTML
            newReview.querySelector("h6").textContent = result.review.author;
            newReview.querySelector("small.text-muted").textContent = result.review.date;
            newReview.querySelector("p.card-text").textContent = result.review.comment;

            // La reseña aparece justo encima del formulario
            form.closest(".card.mt-4").insertAdjacentElement("beforebegin", newReview);
        } else {
            showErrorDialog(result.message || "Error al guardar la reseña.");
        }
    } catch (error) {
        console.error("Error al guardar la reseña:", error);
        showErrorDialog("Ocurrió un error al procesar tu solicitud.");
    }
    return false;
}

// Desactivamos la validación nativa del navegador para mostrar nuestros propios avisos
const reviewForm = document.querySelector('form[action$="/review"]');
reviewForm.noValidate = true;
reviewForm.addEventListener("submit", createReview);
