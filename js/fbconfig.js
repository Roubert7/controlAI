/* Configuração do Firebase (Console ▸ Configurações do projeto ▸ Seus apps ▸ App da Web ▸ "Config").
   Enquanto apiKey estiver vazio, o app funciona como antes (sem login). Estes valores NÃO são segredos:
   quem protege os dados são as regras do Firestore (firestore.rules). */
const FB_CONFIG = { apiKey: 'AIzaSyAzDS6sZMvWc03VcFhfQvEU08gZ2t4pBvQ', authDomain: 'controlai-677cc.firebaseapp.com', projectId: 'controlai-677cc', appId: '1:59851646274:web:dee29c9197ec3b1cefd4db' };
/* Endereço do Web App do Apps Script (só para a IA do Gemini). Ex.: 'https://script.google.com/macros/s/XXXX/exec' */
const FB_AI_URL = 'https://script.google.com/macros/s/AKfycbwVI08sLCh0bA2scDTkXLcFRKWk9Unu_R-mG48aQaqQPRj6RhrMhntSnV_7iBOy2bA/exec';
/* UID da conta administradora (Console ▸ Authentication ▸ Usuários ▸ coluna "UID de usuário"). Libera o painel Admin. */
const FB_ADMIN_UID = 'MMBqGyPj0EPYCtp5wgeF41wDgSn2';
