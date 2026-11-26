import Logo from '../Logo/Logo';

const socialLinks = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/devsampaio', icon: 'fab fa-linkedin-in' },
  { name: 'GitHub', url: 'https://github.com/devsampaios', icon: 'fab fa-github' },
  { name: 'Email', url: 'mailto:mateussampaio2710@gmail.com', icon: 'fas fa-envelope' },
  { name: 'WhatsApp', url: 'https://wa.me/5531973003237', icon: 'fab fa-whatsapp' },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='footer'>
      <div className='container footerInner'>
        <a href='/' aria-label='DevSampaio home'>
          <Logo />
        </a>

        <div className='footerLinks' aria-label='Social links'>
          {socialLinks.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target='_blank'
              rel='noopener noreferrer'
              className='footerLink'
              aria-label={social.name}
            >
              <i className={social.icon} aria-hidden='true' />
            </a>
          ))}
        </div>

        <div className='footerMeta'>© {currentYear} Mateus Sampaio · Made in Minas Gerais, Brazil</div>
      </div>
    </footer>
  );
};

export default Footer;
