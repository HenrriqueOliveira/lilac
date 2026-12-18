import $ from 'jquery';
import { createTopBar, initTopBar } from '../components/TopBar.js';
import { createHeader, initHeader } from '../components/Header.js';
import { createNavbar, initNavbar } from '../components/Navbar.js';
import { createInfoSection, initInfoSection } from '../components/InfoSection.js';
import { createNewsletter, initNewsletter } from '../components/Newsletter.js';
import { createFooter, initFooter } from '../components/Footer.js';
import { fetchCepData, formatCepAddress, formatCepInput } from '../utils/cepService.js';
import '../styles/main.css';

$(document).ready(() => {
  $('body').prepend(createTopBar());
  $('#headerContainer').html(createHeader());
  $('#headerContainer').after(createNavbar({ context: 'page' }));
  $('#infoContainer').html(createInfoSection());
  $('#newsletterContainer').html(createNewsletter());
  $('#footerContainer').html(createFooter());

  initTopBar();
  initHeader();
  initNavbar();
  initInfoSection();
  initNewsletter();
  initFooter();

  $('#registerForm').on('submit', (e) => {
    e.preventDefault();

    const senha = $('#senha').val();
    const confirmacao = $('#confirmacaoSenha').val();

    if (senha !== confirmacao) {
      alert('A confirmação de senha não confere.');
      return;
    }

    alert('Cadastro realizado com sucesso!');
    window.location.href = '/login';
  });

  $('#cep').on('input', function () {
    $(this).val(formatCepInput($(this).val()));
  });

  $('#buscarCep').on('click', async () => {
    const cep = $('#cep').val().trim();
    if (!cep) {
      alert('Digite o CEP para buscar.');
      $('#cep').trigger('focus');
      return;
    }

    const $result = $('#cadastroCepResult');
    $result.removeClass('hidden').text('Consultando CEP...');

    const lookup = await fetchCepData(cep);
    if (!lookup.ok) {
      $result.text(lookup.error);
      return;
    }

    $result.text(formatCepAddress(lookup.data));
  });
});
