// ============================================================
//  Todo List — 完整功能版
//  功能：新增、刪除、編輯、完成、篩選、統計、LocalStorage
// ============================================================

// ── 1. 狀態 (State) ──────────────────────────────────────────
// 整個 App 的資料都存在這兩個變數裡
let todos = [];          // 待辦事項陣列，每筆資料長這樣：{ id, text, completed }
let currentFilter = 'all'; // 目前篩選模式：'all' | 'active' | 'completed'


// ── 2. DOM 元素參考 ───────────────────────────────────────────
const todoInput  = document.getElementById('todoInput');
const addBtn     = document.getElementById('addBtn');
const todoList   = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const remaining  = document.getElementById('remaining');
const filterBtns = document.querySelectorAll('.filter');


// ── 3. LocalStorage 工具函式 ──────────────────────────────────
// 儲存到瀏覽器 
function saveTodos() {
  // localStorage只能存字串，故使用JSON.stringify()將todos陣列轉成字串
  localStorage.setItem('todos', JSON.stringify(todos));
  // 意思是：用 'todos' 這個名字，存這串字串
}

// 從瀏覽器讀取（初始化用）
function loadTodos() {
  // saved = localStorage 裡有沒有存過東西？
  const saved = localStorage.getItem('todos');

  // 有存過 → 把字串解析成陣列，給 todos
  // 用JSON.parse()將字串轉成陣列傳回給todos
  // 沒存過 → 給 todos 一個空陣列
  todos = saved ? JSON.parse(saved) : [];
  // 上面這行是 if...else 的簡寫，等同於下面的程式碼：
  /*
  if (saved) {
    todos = JSON.parse(saved);
  } 
  else {
    todos = [];
  }
  */
}


// ── 4. 產生唯一 ID ────────────────────────────────────────────
function generateId() {
  return Date.now().toString();
  // Date.now(), 回傳現在的時間戳記，單位毫秒
  // .toString(), 把數字轉成字串
}

// ── 5. 核心操作 ───────────────────────────────────────────────

// 新增
function addTodo(text) {
  // trim() 是字串的方法，移除字串頭尾的空白
  const trimmed = text.trim();
  if (!trimmed) return; // 空白不新增

  todos.push({ id: generateId(), text: trimmed, completed: false });
  saveTodos();
  render();
  todoInput.value = ''; // 清空輸入框
}

// 刪除
function deleteTodo(id) {
  /*
  [1, 2, 3, 4, 5].filter(n => n > 3)
  回傳 [4, 5]
  因為只有 4 和 5 符合 n > 3
  
  此 filter 逐一檢查每個 todo：
  { id: 'abc', text: '買東西' }  → 'abc' !== 'abc' 是 false → 不保留（被刪除）
  { id: 'xyz', text: '運動'   }  → 'xyz' !== 'abc' 是 true  → 保留
  { id: 'qqq', text: '讀書'   }  → 'qqq' !== 'abc' 是 true  → 保留
  */
  todos = todos.filter(todo => todo.id !== id);
  saveTodos();
  render();
}

/*
todos.filter(...)  // 回傳新陣列
todos.find(...)    // 回傳單一元素（找到的那筆）
*/

// 切換完成/未完成
function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

// 更新文字（編輯完成後呼叫）
function updateTodo(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) return deleteTodo(id); // 改成空白就刪掉

  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.text = trimmed;
    saveTodos();
    render();
  }
}

// ── 6. 篩選邏輯 ───────────────────────────────────────────────
function getFilteredTodos() {
  if (currentFilter === 'active')    return todos.filter(t => !t.completed);
  if (currentFilter === 'completed') return todos.filter(t => t.completed);
  return todos; // 'all'
}

// ── 7. 渲染（把資料畫到畫面上）──────────────────────────────
function render() {
  const filtered = getFilteredTodos();

  // 更新計數器（永遠顯示未完成總數）
  const activeCount = todos.filter(t => !t.completed).length;
  // 把數字塞進畫面上的計數器元素，textContent 是設定元素的文字內容。
  remaining.textContent = activeCount;

  // 清空清單
  // 每次 render 都先清空再重建，確保畫面和資料同步。
  todoList.innerHTML = '';

  // 空狀態
  /*
  filtered 是空陣列，
  代表沒有項目，把 hidden class 移除，
  空狀態提示就會顯示出來。
  */
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    // 逐筆建立 <li>
    /* 
    逐筆跑過 filtered，
    每筆資料呼叫 createTodoElement() 建立一個 <li> 元素，
    appendChild 把它塞進 <ul> 裡。
    */
    filtered.forEach(todo => {
      const li = createTodoElement(todo);
      todoList.appendChild(li);
    });
  }
}

// ── 8. 建立單一 Todo 的 HTML 元素 ────────────────────────────
function createTodoElement(todo) {
  const li = document.createElement('li');
  // 用 JS 動態建立一個 <li> 元素，這時候它還沒放進畫面，只存在記憶體裡。
  li.className = 'todo-item' + (todo.completed ? ' completed' : '');
  // 未完成 li.className = 'todo-item'
  // 已完成 li.className = 'todo-item completed'
  li.dataset.id = todo.id;
  // 把這筆 todo 的 id 存到 <li> 的 data-id 屬性上
  // 之後編輯或刪除時，從這個 <li> 就能知道它對應的是哪筆資料

  /*
  escapeHtml() 把 HTML 的特殊字元轉成安全的版本，防止 XSS 攻擊。
  ex : 使用者輸入 "alert('你被攻擊了')"
  */
  li.innerHTML = `
    <input type="checkbox" ${todo.completed ? 'checked' : ''} aria-label="標記完成">
    <span class="todo-text">${escapeHtml(todo.text)}</span>
    <input type="text" class="edit-input" value="${escapeHtml(todo.text)}" style="display:none">
    <div class="actions">
      <button class="btn-icon btn-edit"  title="編輯">編輯</button>
      <button class="btn-icon btn-delete" title="刪除">刪除</button>
    </div>
  `;

  // 勾選
  li.querySelector('input[type="checkbox"]').addEventListener('change', () => {
    toggleTodo(todo.id);
  });
  /*
  在這個 <li> 裡面找到 type 為 checkbox 的 <input> 元素。
  差別是 document.querySelector 從整個頁面找，
  li.querySelector 只在這個 <li> 裡面找。
  */

  // 刪除
  li.querySelector('.btn-delete').addEventListener('click', () => {
    deleteTodo(todo.id);
  });

  // 進入編輯模式
  li.querySelector('.btn-edit').addEventListener('click', () => {
    enterEditMode(li);
  });

  // 編輯框 Enter/Esc/blur 儲存
  const editInput = li.querySelector('.edit-input');
  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commitEdit(li, todo.id);
    if (e.key === 'Escape') render(); // 取消：重新渲染
  });
  editInput.addEventListener('blur', () => {
    // 小延遲避免 blur 和 click 衝突
    setTimeout(() => commitEdit(li, todo.id), 150);
  });

  return li;
}

// 切換成編輯模式 UI
function enterEditMode(li) {
  /*
    **整個函式做的事：**
  隱藏文字，顯示輸入框
  按鈕文字換成「儲存」
  樣式切換
  游標移進輸入框，文字自動選取
  綁定儲存行為
  */

  const textSpan  = li.querySelector('.todo-text');
  const editInput = li.querySelector('.edit-input');
  const editBtn   = li.querySelector('.btn-edit');

  textSpan.style.display  = 'none'; // 隱藏，不佔空間
  editInput.style.display = 'block'; // 顯示
  editBtn.textContent     = '儲存';
  editBtn.classList.add('btn-save');
  editBtn.classList.remove('btn-edit');
  editInput.focus(); // 讓輸入框自動獲得焦點，使用者不用再點一次輸入框就能直接打字。
  editInput.select(); //自動選取輸入框裡的文字，方便使用者直接覆蓋輸入，不用手動全選。 

  /*
  點儲存按鈕。
  重新指定按鈕的點擊行為。
  用 `onclick` 而不是 `addEventListener`
  是因為 `onclick` 會覆蓋舊的，確保只有一個處理函式。
  */
  editBtn.onclick = () => commitEdit(li, li.dataset.id);
}

// 提交編輯
function commitEdit(li, id) {
  const editInput = li.querySelector('.edit-input');
  if (editInput && editInput.style.display !== 'none') {
    updateTodo(id, editInput.value);
  }
}

// ── 9. 防止 XSS（HTML 特殊字元轉義）────────────────────────
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── 10. 事件監聽 ─────────────────────────────────────────────

// 點新增按鈕
addBtn.addEventListener('click', () => addTodo(todoInput.value));

// 輸入框按 Enter
todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTodo(todoInput.value);
});

// 篩選按鈕
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;

    // 更新 active 樣式
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    render();
  });
});

// ── 11. 初始化 ────────────────────────────────────────────────
loadTodos();
render();
