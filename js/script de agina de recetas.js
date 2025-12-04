// Variables globales
let currentUser = null;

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
    
    if (adminLinks.length > 0) {
        adminLinks.forEach(link => link.classList.remove('hidden'));
    }
    
    if (logoutLinks.length > 0) {
        logoutLinks.forEach(link => link.classList.remove('hidden'));
    }
}

// Función para cerrar sesión
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Función para cargar recetas
function loadRecipes() {
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    const recipesList = document.getElementById('recipes-list');
    
    if (!recipesList) return;
    
    recipesList.innerHTML = '';
    
    if (recipes.length === 0) {
        recipesList.innerHTML = '<p>No hay recetas disponibles. ¡Sé el primero en agregar una!</p>';
        return;
    }
    
    recipes.forEach(recipe => {
        const recipeCard = createRecipeCard(recipe, false);
        recipesList.appendChild(recipeCard);
    });
}

function createRecipeCard(recipe, isFeatured = false) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    
    let imageHtml = '';
    if (recipe.image) {
        imageHtml = `<img src="${recipe.image}" alt="${recipe.name}" class="recipe-image">`;
    }
    
    let voteSection = '';
    if (!isFeatured) {
        voteSection = `
            <div class="vote-section">
                <button class="vote-btn" onclick="voteRecipe('${recipe.id}', -1)">-</button>
                <span class="vote-count">${recipe.votes}</span>
                <button class="vote-btn" onclick="voteRecipe('${recipe.id}', 1)">+</button>
            </div>
        `;
    }
    
    card.innerHTML = `
        ${imageHtml}
        <h3>${recipe.name}</h3>
        <p><strong>Categoría:</strong> ${getCategoryName(recipe.category)}</p>
        <p><strong>Ingredientes:</strong> ${recipe.ingredients}</p>
        <p><strong>Instrucciones:</strong> ${recipe.instructions}</p>
        <p><strong>Autor:</strong> ${recipe.author}</p>
        <p><strong>Votos:</strong> ${recipe.votes}</p>
        ${voteSection}
    `;
    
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

function voteRecipe(recipeId, value) {
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    const recipeIndex = recipes.findIndex(r => r.id === recipeId);
    
    if (recipeIndex === -1) return;
    
    // Actualizar los votos
    recipes[recipeIndex].votes += value;
    
    // Guardar en localStorage
    localStorage.setItem('recipes', JSON.stringify(recipes));
    
    // Recargar las recetas
    loadRecipes();
}

function filterRecipes() {
    const category = document.getElementById('category-filter').value;
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    const recipesList = document.getElementById('recipes-list');
    
    if (!recipesList) return;
    
    recipesList.innerHTML = '';
    
    let filteredRecipes = recipes;
    
    if (category !== 'all') {
        filteredRecipes = recipes.filter(recipe => recipe.category === category);
    }
    
    if (filteredRecipes.length === 0) {
        recipesList.innerHTML = '<p>No hay recetas en esta categoría.</p>';
        return;
    }
    
    filteredRecipes.forEach(recipe => {
        const recipeCard = createRecipeCard(recipe, false);
        recipesList.appendChild(recipeCard);
    });
}

// Inicialización cuando se carga la página para recetas.html
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si hay usuario logueado
    checkLoggedInUser();
    
    // Cargar recetas
    loadRecipes();
    
    // Configurar evento para filtro
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterRecipes);
    }
});