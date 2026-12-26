import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
})
export class Cadastro {

  nomeCadastro = '';
  emailCadastro = '';
  telefoneCadastro = '';
  creciCadastro = '';
  senhaCadastro = '';
  confirmarSenha = '';

  perfilCadastro: 'usuario' | 'corretor' = 'usuario';

  mensagemErro = '';
  mensagemSucesso = '';

  constructor(private router: Router) {}

  cadastrar(): void {
    this.limparMensagens();

    if (
      !this.nomeCadastro ||
      !this.emailCadastro ||
      !this.senhaCadastro ||
      !this.confirmarSenha
    ) {
      this.mensagemErro = 'Preencha todos os campos.';
      return;
    }

    if (this.senhaCadastro !== this.confirmarSenha) {
      this.mensagemErro = 'As senhas não são iguais.';
      return;
    }

    // Campos obrigatórios somente para corretor
    if (this.perfilCadastro === 'corretor') {
      if (!this.telefoneCadastro || !this.creciCadastro) {
        this.mensagemErro =
          'Para cadastrar um corretor, informe o telefone e o CRECI.';
        return;
      }
    }

    const usuarioSalvo = localStorage.getItem('usuario');

    if (usuarioSalvo) {
      const usuario = JSON.parse(usuarioSalvo);

      if (usuario.email === this.emailCadastro) {
        this.mensagemErro = 'Este e-mail já possui um cadastro.';
        return;
      }
    }

    const novoUsuario = {
      nome: this.nomeCadastro,
      email: this.emailCadastro,
      senha: this.senhaCadastro,
      perfil: this.perfilCadastro,
      telefone: this.telefoneCadastro,
      creci: this.perfilCadastro === 'corretor' ? this.creciCadastro : '',
    };

    localStorage.setItem('usuario', JSON.stringify(novoUsuario));

    this.mensagemSucesso =
      this.perfilCadastro === 'corretor'
        ? 'Cadastro de corretor realizado com sucesso!'
        : 'Cadastro realizado com sucesso!';

    const email = this.emailCadastro;

    setTimeout(() => {
      this.router.navigate(['/login'], { state: { email } });
    }, 1500);
  }

  private limparMensagens(): void {
    this.mensagemErro = '';
    this.mensagemSucesso = '';
  }
}