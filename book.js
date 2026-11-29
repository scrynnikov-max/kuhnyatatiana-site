const recipeDialog = document.getElementById('recipe-dialog');

function fillRecipeList(id, entries) {
  const items = entries.map(entry => {
    const li = document.createElement('li');
    li.textContent = entry;
    return li;
  });
  document.getElementById(id).replaceChildren(...items);
}

for (const link of document.querySelectorAll('[data-read]')) {
  link.addEventListener('click', event => {
    if (typeof recipeDialog.showModal !== 'function' || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const recipe = sampleRecipes[link.dataset.read];
    if (!recipe) return;
    event.preventDefault();
    document.getElementById('dialog-title').textContent = recipe.title;
    document.getElementById('dialog-meta').textContent = [recipe.portions, 'Всего ' + recipe.time, 'Активно ' + recipe.active].join(' · ');
    document.getElementById('dialog-nutrition').textContent = recipe.nutrition;
    document.getElementById('dialog-equipment').textContent = 'Посуда. ' + recipe.equipment;
    const tip = document.getElementById('dialog-tip');
    tip.textContent = recipe.tip;
    tip.hidden = !recipe.tip;
    fillRecipeList('dialog-ingredients', recipe.ingredients);
    fillRecipeList('dialog-steps', recipe.steps);
    recipeDialog.showModal();
    recipeDialog.scrollTop = 0;
  });
}

document.querySelector('.dialog-book').addEventListener('click', () => recipeDialog.close());
