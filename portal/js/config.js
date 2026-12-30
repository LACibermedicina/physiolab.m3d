// Configuração do portal. Na web a API é servida pelo mesmo domínio em /api.
// No aplicativo Android (build-apk.sh) este arquivo é regravado com server (https://...), app:true e demo:false.
// Aberto dentro do app (iframe): o app passa idioma, tema e, na demonstração, a pessoa fictícia pelo nome da janela.
window.PHYSIOLAB={apiBase:'/api',mode:'demo',server:'',app:false,demo:true};
