// API 기본 URL
const API_BASE_URL = '/api/posts';

// 전역 변수
let currentPage = 0;
let currentKeyword = '';
let currentPostId = null;

// DOM이 로드된 후 실행
document.addEventListener('DOMContentLoaded', function() {
    console.log('World Trip Club 게시판이 준비되었습니다!');
    init();
});

function init() {
    // 게시글 목록 로드
    loadPosts();
    
    // 이벤트 리스너 설정
    document.getElementById('writeBtn').addEventListener('click', showPostForm);
    document.getElementById('cancelBtn').addEventListener('click', showBoardList);
    document.getElementById('backBtn').addEventListener('click', showBoardList);
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('post-form-element').addEventListener('submit', handleSubmit);
    document.getElementById('editBtn').addEventListener('click', handleEdit);
    document.getElementById('deleteBtn').addEventListener('click', handleDelete);
    
    // Enter 키로 검색
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
}

// 게시글 목록 로드
async function loadPosts(page = 0) {
    try {
        let url = `${API_BASE_URL}?page=${page}&size=10&sortBy=id&sortDir=DESC`;
        
        if (currentKeyword) {
            url = `${API_BASE_URL}/search?keyword=${encodeURIComponent(currentKeyword)}&page=${page}&size=10`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        displayPosts(data.content);
        displayPagination(data);
        currentPage = page;
    } catch (error) {
        console.error('게시글 목록 로드 실패:', error);
        alert('게시글 목록을 불러오는 데 실패했습니다.');
    }
}

// 게시글 목록 표시
function displayPosts(posts) {
    const tbody = document.getElementById('post-list');
    
    if (posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">등록된 게시글이 없습니다.</td></tr>';
        return;
    }
    
    tbody.innerHTML = posts.map(post => `
        <tr>
            <td>${post.id}</td>
            <td class="title-cell" onclick="viewPost(${post.id})">${escapeHtml(post.title)}</td>
            <td>${escapeHtml(post.author || '익명')}</td>
            <td>${post.viewCount || 0}</td>
            <td>${formatDate(post.createdAt)}</td>
            <td>
                <button class="btn btn-primary" style="padding: 4px 8px; font-size: 12px;" onclick="viewPost(${post.id})">보기</button>
            </td>
        </tr>
    `).join('');
}

// 페이지네이션 표시
function displayPagination(data) {
    const pagination = document.getElementById('pagination');
    const totalPages = data.totalPages;
    const currentPageNum = data.number;
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHtml = '';
    
    // 이전 페이지 버튼
    if (currentPageNum > 0) {
        paginationHtml += `<button onclick="loadPosts(${currentPageNum - 1})">이전</button>`;
    }
    
    // 페이지 번호 버튼
    for (let i = 0; i < totalPages; i++) {
        if (i === currentPageNum) {
            paginationHtml += `<button class="active">${i + 1}</button>`;
        } else {
            paginationHtml += `<button onclick="loadPosts(${i})">${i + 1}</button>`;
        }
    }
    
    // 다음 페이지 버튼
    if (currentPageNum < totalPages - 1) {
        paginationHtml += `<button onclick="loadPosts(${currentPageNum + 1})">다음</button>`;
    }
    
    pagination.innerHTML = paginationHtml;
}

// 게시글 상세 조회
async function viewPost(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        const post = await response.json();
        
        currentPostId = post.id;
        
        document.getElementById('detail-title').textContent = post.title;
        document.getElementById('detail-author').textContent = post.author || '익명';
        document.getElementById('detail-view-count').textContent = post.viewCount || 0;
        document.getElementById('detail-created-at').textContent = formatDate(post.createdAt);
        document.getElementById('detail-content').textContent = post.content;
        
        document.getElementById('board-list').style.display = 'none';
        document.getElementById('post-form').style.display = 'none';
        document.getElementById('post-detail').style.display = 'block';
    } catch (error) {
        console.error('게시글 조회 실패:', error);
        alert('게시글을 불러오는 데 실패했습니다.');
    }
}

// 게시글 작성 폼 표시
function showPostForm() {
    currentPostId = null;
    document.getElementById('post-form-element').reset();
    document.getElementById('post-id').value = '';
    document.getElementById('form-title').textContent = '게시글 작성';
    
    document.getElementById('board-list').style.display = 'none';
    document.getElementById('post-detail').style.display = 'none';
    document.getElementById('post-form').style.display = 'block';
}

// 게시글 목록 표시
function showBoardList() {
    document.getElementById('board-list').style.display = 'block';
    document.getElementById('post-form').style.display = 'none';
    document.getElementById('post-detail').style.display = 'none';
    loadPosts(currentPage);
}

// 게시글 저장 (작성/수정)
async function handleSubmit(e) {
    e.preventDefault();
    
    const postId = document.getElementById('post-id').value;
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const content = document.getElementById('content').value;
    
    const postData = {
        title: title,
        author: author,
        content: content
    };
    
    try {
        let response;
        if (postId) {
            // 수정
            response = await fetch(`${API_BASE_URL}/${postId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(postData)
            });
        } else {
            // 작성
            response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(postData)
            });
        }
        
        if (response.ok) {
            alert(postId ? '게시글이 수정되었습니다.' : '게시글이 등록되었습니다.');
            showBoardList();
        } else {
            throw new Error('게시글 저장 실패');
        }
    } catch (error) {
        console.error('게시글 저장 실패:', error);
        alert('게시글을 저장하는 데 실패했습니다.');
    }
}

// 게시글 수정
function handleEdit() {
    if (!currentPostId) return;
    
    // 현재 게시글 정보를 폼에 채우기
    const title = document.getElementById('detail-title').textContent;
    const author = document.getElementById('detail-author').textContent;
    const content = document.getElementById('detail-content').textContent;
    
    document.getElementById('post-id').value = currentPostId;
    document.getElementById('title').value = title;
    document.getElementById('author').value = author;
    document.getElementById('content').value = content;
    document.getElementById('form-title').textContent = '게시글 수정';
    
    document.getElementById('board-list').style.display = 'none';
    document.getElementById('post-detail').style.display = 'none';
    document.getElementById('post-form').style.display = 'block';
}

// 게시글 삭제
async function handleDelete() {
    if (!currentPostId) return;
    
    if (!confirm('정말 삭제하시겠습니까?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/${currentPostId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('게시글이 삭제되었습니다.');
            showBoardList();
        } else {
            throw new Error('게시글 삭제 실패');
        }
    } catch (error) {
        console.error('게시글 삭제 실패:', error);
        alert('게시글을 삭제하는 데 실패했습니다.');
    }
}

// 검색 처리
function handleSearch() {
    const keyword = document.getElementById('searchInput').value.trim();
    currentKeyword = keyword;
    currentPage = 0;
    loadPosts(0);
}

// 날짜 포맷
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR');
}

// HTML 이스케이프
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
