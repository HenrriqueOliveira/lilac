import $ from 'jquery';
import { createTopBar, initTopBar } from '../components/TopBar.js';
import { createHeader, initHeader } from '../components/Header.js';
import { createNavbar, initNavbar } from '../components/Navbar.js';
import { createInfoSection, initInfoSection } from '../components/InfoSection.js';
import { createNewsletter, initNewsletter } from '../components/Newsletter.js';
import { createFooter, initFooter } from '../components/Footer.js';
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

  $('#loginForm').on('submit', (e) => {
    e.preventDefault();
    alert('Login realizado com sucesso!');
    window.location.href = '/';
  });
});
