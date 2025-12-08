
const alunosIniciais = [
    { id: 1, nome: "Carlos Silva", idade: 28, modalidade: "Musculação", dataCadastro: "2024-11-15" },
    { id: 2, nome: "Maria Santos", idade: 32, modalidade: "Pilates", dataCadastro: "2024-11-10" },
];


function inicializarDados() {
    if (!localStorage.getItem('alunos')) {
        localStorage.setItem('alunos', JSON.stringify(alunosIniciais));
    }
    if (!localStorage.getItem('proximoId')) {
        localStorage.setItem('proximoId', '3');
    }
}


function obterAlunos() {
    const dados = localStorage.getItem('alunos');
    return dados ? JSON.parse(dados) : [];
}


function salvarAlunos(alunos) {
    localStorage.setItem('alunos', JSON.stringify(alunos));
}


function obterProximoId() {
    const id = parseInt(localStorage.getItem('proximoId'));
    localStorage.setItem('proximoId', (id + 1).toString());
    return id;
}



const usuarioValido = {
    usuario: 'admin',
    senha: '123456',

};


function estaAutenticado() {
    return localStorage.getItem('autenticado') === 'true';
}


function fazerLogin(usuario, senha) {
    if (usuario === usuarioValido.usuario && senha === usuarioValido.senha) {
        localStorage.setItem('autenticado', 'true');
        localStorage.setItem('usuarioLogado', usuario);
        return true;
    }
    return false;
}


function fazerLogout() {
    localStorage.removeItem('autenticado');
    localStorage.removeItem('usuarioLogado');
    window.location.href = 'index.html';
}


function verificarAutenticacao() {
    const paginaAtual = window.location.pathname.split('/').pop();
    if (paginaAtual === 'alunos.html' && !estaAutenticado()) {
        window.location.href = 'login.html';
    }
}


function atualizarNavegacao() {
    const loginLink = document.querySelector('.btn-login');
    if (loginLink) {
        if (estaAutenticado()) {
            loginLink.textContent = 'Logout';
            loginLink.href = '#';
            loginLink.setAttribute('data-logout', 'true');

            const novoLink = loginLink.cloneNode(true);
            loginLink.parentNode.replaceChild(novoLink, loginLink);

            novoLink.addEventListener('click', function (e) {
                e.preventDefault();
                fazerLogout();
            });
        } else {
            loginLink.textContent = 'Login';
            loginLink.href = 'login.html';
            loginLink.removeAttribute('data-logout');
        }
    }
}

document.addEventListener('DOMContentLoaded', function () {
    inicializarDados();
    verificarAutenticacao();
    atualizarNavegacao();


    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const usuario = document.getElementById('usuario').value;
            const senha = document.getElementById('senha').value;
            const errorMessage = document.getElementById('errorMessage');

            if (fazerLogin(usuario, senha)) {

                errorMessage.classList.remove('show');
                window.location.href = 'alunos.html';
            } else {

                errorMessage.textContent = 'Usuário ou senha inválidos!';
                errorMessage.classList.add('show');
                document.getElementById('senha').value = '';
            }
        });
    }


    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn && !logoutBtn.classList.contains('navbar-logout')) {
        logoutBtn.addEventListener('click', function (e) {
            e.preventDefault();
            fazerLogout();
        });
    }


    const alunoForm = document.getElementById('alunoForm');
    if (alunoForm) {
        alunoForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const nome = document.getElementById('nome').value.trim();
            const idade = parseInt(document.getElementById('idade').value);
            const modalidade = document.getElementById('modalidade').value;
            const formMessage = document.getElementById('formMessage');


            if (!nome || !idade || !modalidade) {
                formMessage.textContent = 'Por favor, preencha todos os campos!';
                formMessage.className = 'form-message error';
                return;
            }

            if (idade < 15 || idade > 100) {
                formMessage.textContent = 'A idade deve estar entre 15 e 100 anos!';
                formMessage.className = 'form-message error';
                return;
            }


            const novoAluno = {
                id: obterProximoId(),
                nome: nome,
                idade: idade,
                modalidade: modalidade,
                dataCadastro: new Date().toISOString().split('T')[0]
            };


            const alunos = obterAlunos();
            alunos.push(novoAluno);
            salvarAlunos(alunos);


            formMessage.textContent = 'Aluno cadastrado com sucesso!';
            formMessage.className = 'form-message success';


            alunoForm.reset();


            setTimeout(() => {
                atualizarTabelaAlunos();
                formMessage.className = 'form-message';
                formMessage.textContent = '';
            }, 1500);
        });
    }


    const editForm = document.getElementById('editForm');
    if (editForm) {
        editForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const id = parseInt(document.getElementById('editId').value);
            const nome = document.getElementById('editNome').value.trim();
            const idade = parseInt(document.getElementById('editIdade').value);
            const modalidade = document.getElementById('editModalidade').value;

            if (!nome || !idade || !modalidade) {
                alert('Por favor, preencha todos os campos!');
                return;
            }

            if (idade < 15 || idade > 100) {
                alert('A idade deve estar entre 15 e 100 anos!');
                return;
            }


            const alunos = obterAlunos();
            const aluno = alunos.find(a => a.id === id);
            if (aluno) {
                aluno.nome = nome;
                aluno.idade = idade;
                aluno.modalidade = modalidade;
                salvarAlunos(alunos);
            }


            fecharModal();
            atualizarTabelaAlunos();
        });
    }


    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', fecharModal);
    }


    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', fecharModal);
    }

    if (document.getElementById('alunosTableBody')) {
        atualizarTabelaAlunos();
    }
});



function atualizarTabelaAlunos() {
    const alunos = obterAlunos();
    const tableBody = document.getElementById('alunosTableBody');
    const emptyMessage = document.getElementById('emptyMessage');

    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (alunos.length === 0) {
        emptyMessage.classList.add('show');
        return;
    }

    emptyMessage.classList.remove('show');

    alunos.forEach(aluno => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${aluno.id}</td>
            <td>${aluno.nome}</td>
            <td>${aluno.idade}</td>
            <td>${aluno.modalidade}</td>
            <td>${formatarData(aluno.dataCadastro)}</td>
            <td>
                <div class="actions">
                    <button class="btn-edit" onclick="abrirModalEdicao(${aluno.id})">Editar</button>
                    <button class="btn-delete" onclick="deletarAluno(${aluno.id})">Excluir</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function formatarData(data) {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
}



function abrirModalEdicao(id) {
    const alunos = obterAlunos();
    const aluno = alunos.find(a => a.id === id);

    if (aluno) {
        document.getElementById('editId').value = aluno.id;
        document.getElementById('editNome').value = aluno.nome;
        document.getElementById('editIdade').value = aluno.idade;
        document.getElementById('editModalidade').value = aluno.modalidade;

        const modal = document.getElementById('editModal');
        modal.classList.add('show');
    }
}

function fecharModal() {
    const modal = document.getElementById('editModal');
    modal.classList.remove('show');
}


window.addEventListener('click', function (event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        fecharModal();
    }
});


function deletarAluno(id) {
    if (confirm('Tem certeza que deseja deletar este aluno?')) {
        const alunos = obterAlunos();
        const alunosAtualizados = alunos.filter(a => a.id !== id);
        salvarAlunos(alunosAtualizados);
        atualizarTabelaAlunos();
    }
}

function toggleMenu() {
    const menu = document.getElementById("menu");
    menu.classList.toggle("active");
}

