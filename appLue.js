// 1. 狀態
let todos = [];
let currentFilter = 'all';

// 2. DOM 元素
// 將html中的各個元素存取到變數做操作
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const remaining = document.getElementById('remaining');
// 取符合當下的filter, filter為元素, 故使用.filter
const filters = document.querySelectorAll('.filter');

// 3. LocalStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos))
}
function loadTodos() {
    const loadTemp = localStorage.getItem('todos');
    if (loadTemp) {
        todos = JSON.parse(loadTemp);
        // 將字串轉回陣列JSON.parse
    }
    else {
        todos = [];
    }
}

// 4. 產生ID
function generateID() {
    return Date.now().toString();
    // 時間戳記Date.now()
}

// 5. 核心操作
function addTodo(text) {
    let temp = text.trim();
    if (!temp) return;

    todos.push({
        id : generateID(),
        text : text.trim(),
        completed : false //預設為完成
    });
    saveTodos();
    render(); // 下面才會做render function(渲染)
    todoInput.value = '';
}
function deleteTodo(id) {
    // 用filter()
    todos = todos.filter(
        x => x.id !== id
    );
    saveTodos();
    render();
}
function toggleTodo(id) {
    let temp = todos.find(
        x => x.id === id
    );
    // 找到後, 做completed反轉
    if (temp) {
        temp.completed = !temp.completed;
    }
    saveTodos();
    render();
}
function updateTodo(id, newText) {
    let temp = newText.trim();
    // 空白刪除
    if (!temp) {
        return deleteTodo(id);
    }
    let update  = todos.find(
        x => x.id === id
    )
    update.text = temp;
    saveTodos();
    render();
}

// 6. 篩選
function getFilteredTodos(){
    if (currentFilter === 'active')
        return todos.filter(x => !x.completed);
    if (currentFilter === 'completed')
        return todos.filter(x => x.completed);
    return todos;
}

// 7. Render
function render(){
    const filtered = getFilteredTodos();
    const count = todos.filter(x => !x.completed).length;
    remaining.innerText = count;

    // 每次render都清空todoList
    todoList.innerHTML='';

    // 顯示狀態
    if (filtered.length === 0) {
        // 顯示空狀態提示
        // 提示：把 hidden class 移除
        emptyState.classList.remove('hidden');
    } else {
        // 隱藏空狀態提示
        // 提示：把 hidden class 加回去
        emptyState.classList.add('hidden');
        // 逐筆呼叫 createTodoElement()，把回傳的 li append 進 todoList
        filtered.forEach(x => {
            const li = createTodoElement(x);
            todoList.appendChild(li);
        });
    }
}

// 8. 建立單一 Todo 元素
function createTodoElement(todo) {
    // 第一步：建立 li，設定基本屬性
    const li = document.createElement('li');
    // li 的 class 要根據 todo.completed 決定
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    // li 的 dataset.id 存 todo.id
    li.dataset.id = todo.id;

    // 第二步：用 innerHTML 塞內容
    li.innerHTML = `
        <input type="checkbox" ${todo.completed ? 'checked' : ''}>
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <input type="text" class="edit-input" value="${escapeHtml(todo.text)}" style="display:none">
        <div class="actions">
            <button class="btn-icon btn-edit">編輯</button>
            <button class="btn-icon btn-delete">刪除</button>
        </div>
    `;

    // 第三步：綁定事件（自己想想要綁哪些）

    // checkbox 勾選 → ?
    // 找到 checkbox 元素，監聽 change 事件
    // 觸發時呼叫哪個核心函式？
    // 提示：切換完成狀態
    li.querySelector('input[type="checkbox"]').addEventListener('change', () => {
        // 呼叫 ???(todo.id)
        toggleTodo(todo.id);
    });

    // 刪除按鈕 → ?
    // 找到刪除按鈕，監聽 click 事件
    // 觸發時呼叫哪個核心函式？
    li.querySelector('.btn-delete').addEventListener('click', () => {
        // 呼叫 ???(todo.id)
        deleteTodo(todo.id);
    });

    // 編輯按鈕 → ?
    // 找到編輯按鈕，監聽 click 事件
    // 觸發時呼叫哪個核心函式？
    // 提示：進入編輯模式，還沒改資料
    li.querySelector('.btn-edit').addEventListener('click', () => {
        // 呼叫 ???(li)
        enterEditMode(li);
    });
    
    // 新增鍵盤Enter跟Esc監聽事件
    const editInput = li.querySelector('.edit-input');
    editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter')  {commitEdit(li, li.dataset.id)}
    if (e.key === 'Escape') {render()}
    });

    return li;
}


// 9. 編輯模式
function enterEditMode(li) {
    // 先找到 li 裡面三個東西
    // 1. class 為 todo-text 的 span
    const todoSpan = li.querySelector('.todo-text');
    // 2. class 為 edit-input 的 input
    const editInput = li.querySelector('.edit-input');
    // 3. class 為 btn-edit 的按鈕
    const btnEdit = li.querySelector('.btn-edit');

    // 然後做這些事：
    // 把 span 隱藏        → style.display = 'none'
    todoSpan.style.display = 'none';
    // 把 edit-input 顯示  → style.display = 'block'
    editInput.style.display = 'block';
    // 把按鈕文字改成「儲存」 → textContent
    btnEdit.textContent = '儲存';
    // 讓輸入框獲得焦點    → focus()
    editInput.focus();
    // 自動選取文字        → select()
    editInput.select();

    // 最後綁定儲存按鈕的點擊行為
    // 用 onclick，不用 addEventListener
    // 提示：onclick = () => commitEdit(li, li.dataset.id)
    btnEdit.onclick = () => commitEdit(li, li.dataset.id);
}
function commitEdit(li, id) {
    // 找到 edit-input
    const editInput = li.querySelector('.edit-input');
    // 確認它目前是顯示狀態（style.display !== 'none'）
    // 才呼叫 updateTodo(id, 輸入框的值)
    if (editInput.style.display !== 'none') {
        updateTodo(id, editInput.value);
    }
}

// 10. XSS 防護
function escapeHtml(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// 11. 事件監聽
// 新增按鈕 click → addTodo
addBtn.addEventListener('click', () => addTodo(todoInput.value) );

// 輸入框 keydown → Enter 時 addTodo
todoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter'){
        addTodo(todoInput.value);
    }
});

// 篩選按鈕們 → 更新 currentFilter，切換 active class，render
filters.forEach(button => {
    button.addEventListener('click', ()=> {
        currentFilter = button.dataset.filter;
        // active class 的切換也要在這裡
        filters.forEach(x => x.classList.remove('active'));
        button.classList.add('active');

        render();  // ✅ 在 click 事件裡面
    })
})

// 12. 初始化
loadTodos();
render();
