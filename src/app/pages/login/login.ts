import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  // Se veio da tela de cadastro, o e-mail já chega preenchido
  emailLogin: string = history.state?.email ?? '';
  senhaLogin = '';

  // LGPD
  aceitouLGPD = false;

  mensagemErro = '';

  constructor(private router: Router) {}

  entrar(): void {
    this.mensagemErro = '';

    if (!this.emailLogin || !this.senhaLogin) {
      this.mensagemErro = 'Preencha o e-mail e a senha.';
      return;
    }

    const usuarioSalvo = localStorage.getItem('usuario');

    if (!usuarioSalvo) {
      this.mensagemErro =
        'Nenhuma conta encontrada. Clique em "Cadastre-se" para criar uma conta.';
      return;
    }

    const usuario = JSON.parse(usuarioSalvo);

    if (
      this.emailLogin !== usuario.email ||
      this.senhaLogin !== usuario.senha
    ) {
      this.mensagemErro = 'E-mail ou senha incorretos.';
      return;
    }

    localStorage.setItem('usuarioLogado', 'true');

    if (usuario.perfil === 'corretor') {
      this.router.navigate(['/corretor']);
    } else {
      this.router.navigate(['/home']);
    }
  }
}