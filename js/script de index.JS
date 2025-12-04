// Variables globales
let currentUser = null;

// Función para inicializar datos de ejemplo
function initializeSampleData() {
    if (!localStorage.getItem('recipes')) {
        const sampleRecipes = [
            {
                id: generateId(),
                name: 'Tacos al Pastor',
                category: 'plato-fuerte',
                ingredients: 'Carne de cerdo, Piña, Cebolla, Cilantro, Tortillas, Salsa',
                instructions: 'Marinar la carne, cocinar en trompo, servir en tortillas con piña, cebolla y cilantro.',
                author: 'admin',
                votes: 15,
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Guacamole',
                category: 'entrada',
                ingredients: 'Aguacates, Cebolla, Tomate, Limón, Cilantro, Sal',
                instructions: 'Machacar los aguacates, mezclar con los demás ingredientes y servir.',
                author: 'admin',
                votes: 12,
                createdAt: new Date().toISOString()
            },
            {
                id: generateId(),
                name: 'Churros',
                category: 'postre',
                ingredients: 'Harina, Agua, Azúcar, Canela, Aceite',
                instructions: 'Preparar la masa, freír en aceite caliente y espolvorear con azúcar y canela.',
                author: 'admin',
                votes: 8,
                createdAt: new Date().toISOString()
            }
        ];
        
        localStorage.setItem('recipes', JSON.stringify(sampleRecipes));
    }
    
    if (!localStorage.getItem('users')) {
        const sampleUsers = [
            {
                username: 'admin',
                email: 'admin@saboresmexico.com',
                password: 'admin123'
            }
        ];
        
        localStorage.setItem('users', JSON.stringify(sampleUsers));
    }
}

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

// Función para cargar recetas destacadas
function loadFeaturedRecipes() {
    const recipes = JSON.parse(localStorage.getItem('recipes')) || [];
    const featuredList = document.getElementById('featured-recipes-list');
    
    if (!featuredList) return;
    
    featuredList.innerHTML = '';
    
    // Mostrar las 3 recetas con más votos
    const topRecipes = [...recipes]
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 3);
    
    if (topRecipes.length === 0) {
        featuredList.innerHTML = '<p>No hay recetas destacadas todavía.</p>';
        return;
    }
    
    topRecipes.forEach(recipe => {
        const recipeCard = createRecipeCard(recipe, true);
        featuredList.appendChild(recipeCard);
    });
}

function createRecipeCard(recipe, isFeatured = false) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    
    let imageHtml = '';
    if (recipe.image) {
        imageHtml = `<img src="${recipe.image}" alt="${recipe.name}" class="recipe-image">`;
    }
    
    card.innerHTML = `
        ${imageHtml}
        <h3>${recipe.name}</h3>
        <p><strong>Categoría:</strong> ${getCategoryName(recipe.category)}</p>
        <p><strong>Ingredientes:</strong> ${recipe.ingredients}</p>
        <p><strong>Instrucciones:</strong> ${recipe.instructions}</p>
        <p><strong>Autor:</strong> ${recipe.author}</p>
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

// Inicialización cuando se carga la página para index.html
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar datos de ejemplo
    initializeSampleData();
    
    // Verificar si hay usuario logueado
    checkLoggedInUser();
    
    // Cargar recetas destacadas
    loadFeaturedRecipes();
});