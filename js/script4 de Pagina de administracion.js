// Variables globales
let currentUser = null;
let editingRecipeId = null;

// Función para generar IDs únicos
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Función para verificar si hay un usuario logueado
function checkLoggedInUser() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        currentUser = user;
        updateUIForLoggedInUser();
    }
    return user;
}

// Función para actualizar la interfaz cuando hay un usuario logueado
function updateUIForLoggedInUser() {
    const adminLinks = document.querySelectorAll('#admin-link');
    const logoutLinks = document.querySelectorAll('#logout-link');
    const currentUserSpans = document.querySelectorAll('#current-user');
    
    if (adminLinks.length > 0) {
        adminLinks.forEach(link => link.classList.remove('hidden'));
    }
    
    if (logoutLinks.length > 0) {
        logoutLinks.forEach(link => link.classList.remove('hidden'));
    }
    
    if (currentUserSpans.length > 0) {
        currentUserSpans.forEach(span => {
            if (span) span.textContent = currentUser.username;
        });
    }
}

// Función para cerrar sesión
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Función para cargar recetas del administrador
function loadAdminRecipes() {
    if (!currentUser) return;
    
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    const adminRecipesList = document.getElementById('admin-recipes-list');
    
    if (!adminRecipesList) return;
    
    adminRecipesList.innerHTML = '';
    
    const userRecipes = recipes.filter(recipe => recipe.author === currentUser.username);
    
    if (userRecipes.length === 0) {
        adminRecipesList.innerHTML = '<p>No has creado ninguna receta todavía.</p>';
        return;
    }
    
    userRecipes.forEach(recipe => {
        const recipeCard = createRecipeCard(recipe, true, true);
        adminRecipesList.appendChild(recipeCard);
    });
}

function createRecipeCard(recipe, isFeatured = false, isAdmin = false) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    
    // Eliminamos la lógica para mostrar imágenes
    let cardContent = `
        <h3>${recipe.name}</h3>
        <p><strong>Categoría:</strong> ${getCategoryName(recipe.category)}</p>
        <p><strong>Ingredientes:</strong> ${recipe.ingredients}</p>
        <p><strong>Instrucciones:</strong> ${recipe.instructions}</p>
        <p><strong>Autor:</strong> ${recipe.author}</p>
        <p><strong>Votos:</strong> ${recipe.votes}</p>
    `;
    
    // Solo agregar acciones de administración si es necesario
    if (isAdmin) {
        cardContent += `
            <div class="recipe-actions">
                <button class="btn-secondary" onclick="editRecipe('${recipe.id}')">Editar</button>
                <button class="btn-danger" onclick="deleteRecipe('${recipe.id}')">Eliminar</button>
            </div>
        `;
    }
    
    card.innerHTML = cardContent;
    
    return card;
}

function getCategoryName(category) {
    const categories = {
        'entrada': 'Entrada',
        'plato-fuerte': 'Plato Fuerte',
        'postre': 'Postre',
        'bebida': 'Bebida'
    };
    
    return categories[category] || category;
}

// Función para manejar el envío del formulario de recetas
function handleRecipeSubmit(e) {
    e.preventDefault();
    
    if (!currentUser) {
        alert('Debes iniciar sesión para agregar recetas');
        return;
    }
    
    const name = document.getElementById('recipe-name').value;
    const category = document.getElementById('recipe-category').value;
    const ingredients = document.getElementById('recipe-ingredients').value;
    const instructions = document.getElementById('recipe-instructions').value;
    
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    
    if (editingRecipeId) {
        // Editar receta existente
        const index = recipes.findIndex(r => r.id === editingRecipeId);
        if (index !== -1) {
            recipes[index] = {
                ...recipes[index],
                name,
                category,
                ingredients,
                instructions
            };
            
            localStorage.setItem('recipes', JSON.stringify(recipes));
            
            // Mostrar mensaje de éxito
            showMessage('Receta actualizada exitosamente', 'success');
        }
        
        // Limpiar el formulario y salir del modo edición
        cancelEdit();
    } else {
        // Crear nueva receta
        const newRecipe = {
            id: generateId(),
            name,
            category,
            ingredients,
            instructions,
            author: currentUser.username,
            votes: 0,
            createdAt: new Date().toISOString()
        };
        
        recipes.push(newRecipe);
        localStorage.setItem('recipes', JSON.stringify(recipes));
        
        // Mostrar mensaje de éxito
        showMessage('Receta agregada exitosamente', 'success');
        
        // Limpiar el formulario
        document.getElementById('recipe-form').reset();
    }
    
    // Recargar las recetas del administrador
    loadAdminRecipes();
}

function editRecipe(recipeId) {
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    const recipe = recipes.find(r => r.id === recipeId);
    
    if (!recipe) return;
    
    // Llenar el formulario con los datos de la receta
    document.getElementById('recipe-id').value = recipe.id;
    document.getElementById('recipe-name').value = recipe.name;
    document.getElementById('recipe-category').value = recipe.category;
    document.getElementById('recipe-ingredients').value = recipe.ingredients;
    document.getElementById('recipe-instructions').value = recipe.instructions;
    
    // Cambiar el texto del botón
    document.getElementById('save-recipe-btn').textContent = 'Actualizar Receta';
    
    // Mostrar el botón de cancelar
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
    
    // Guardar el ID de la receta que se está editando
    editingRecipeId = recipeId;
}

function cancelEdit() {
    // Limpiar el formulario
    document.getElementById('recipe-form').reset();
    document.getElementById('recipe-id').value = '';
    
    // Restaurar el texto del botón
    document.getElementById('save-recipe-btn').textContent = 'Guardar Receta';
    
    // Ocultar el botón de cancelar
    document.getElementById('cancel-edit-btn').classList.add('hidden');
    
    // Limpiar el ID de edición
    editingRecipeId = null;
}

function deleteRecipe(recipeId) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta receta?')) {
        return;
    }
    
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    const updatedRecipes = recipes.filter(r => r.id !== recipeId);
    
    localStorage.setItem('recipes', JSON.stringify(updatedRecipes));
    
    // Recargar las recetas
    loadAdminRecipes();
    
    // Mostrar mensaje de éxito
    showMessage('Receta eliminada exitosamente', 'success');
}

// Funciones auxiliares
function showMessage(message, type) {
    // Crear un elemento de mensaje temporal
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insertar al principio del contenedor principal
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(messageDiv, container.firstChild);
        
        // Eliminar después de 3 segundos
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Inicialización cuando se carga la página para administracion.html
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si hay usuario logueado
    checkLoggedInUser();
    
    // Verificar si el usuario está logueado
    if (!currentUser) {
        document.getElementById('not-logged-message').classList.remove('hidden');
        document.getElementById('admin-content').classList.add('hidden');
        return;
    }
    
    document.getElementById('not-logged-message').classList.add('hidden');
    document.getElementById('admin-content').classList.remove('hidden');
    updateUIForLoggedInUser();
    
    // Cargar recetas del administrador
    loadAdminRecipes();
    
    // Configurar eventos del formulario
    const recipeForm = document.getElementById('recipe-form');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    
    if (recipeForm) {
        recipeForm.addEventListener('submit', handleRecipeSubmit);
    }
    
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', cancelEdit);
    }
});