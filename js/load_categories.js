fetch("data/categories.json")
  .then(res => res.json())
  .then(data => {
    const ul = document.getElementById("categoryList");
    data.categories.forEach(cat => {
      const li = document.createElement("li");
      li.classList.add("category-card");

      // Category title
      const title = document.createElement("div");
      title.className = "category-title";
      title.textContent = cat.name;
      li.appendChild(title);

      // Button group
      const btnGroup = document.createElement("div");

      const startBtn = document.createElement("button");
      startBtn.textContent = "Start Tests";
      startBtn.onclick = () => {
        window.location.href = `tests.html?category=${encodeURIComponent(cat.name)}`;
      };
      startBtn.className = "btn start-btn";

      const explainBtn = document.createElement("button");
      explainBtn.textContent = "Introduction";
      explainBtn.onclick = () => {
        const fileName = cat.name.toLowerCase().replace(/\s+/g, "-") + ".html";
        window.location.href = `explanations/${fileName}`;
      };
      explainBtn.className = "btn explanation-btn";

      btnGroup.appendChild(startBtn);
      btnGroup.appendChild(explainBtn);
      li.appendChild(btnGroup);
      ul.appendChild(li);
    });
  });
