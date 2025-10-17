export default {
  store: true,
  app: {
    head: {
      title: 'Chating-app',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'stylesheet', href: 'https://stackpath.bootstrapcdn.com/bootstrap/3.4.1/css/bootstrap.min.css' }, // Bootstrap 3 CDN
        { rel: 'stylesheet', href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css' }, // Updated Font Awesome 6.5.0 CDN
        {
          href: 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap',
          rel: 'stylesheet',
        },
      ],
      script: [
        { src: 'https://code.jquery.com/jquery-3.6.0.min.js' }, // jQuery for Bootstrap
        { src: 'https://stackpath.bootstrapcdn.com/bootstrap/3.4.1/js/bootstrap.min.js' }, // Bootstrap JS
      ],
    },
  },

  compatibilityDate: '2025-01-21',
  components: true,

  plugins: [
    { src: '~/plugins/sweetalert.js', mode: 'client' },
  ],
  server: {
    host: '0.0.0.0', // Listen on all network interfaces
    port: 3000,       // You can change this if needed
  }
};
