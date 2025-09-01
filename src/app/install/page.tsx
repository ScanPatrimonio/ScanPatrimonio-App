
"use client";

import * as React from 'react';

const PwaInstallPage = () => {
  const [installPrompt, setInstallPrompt] = React.useState<any>(null);
  const [isInstallable, setIsInstallable] = React.useState(false);
  const [installMessage, setInstallMessage] = React.useState('Verificando suporte à instalação...');

  React.useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
      setIsInstallable(true);
      setInstallMessage('Seu navegador suporta instalação do aplicativo!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    const handleAppInstalled = () => {
      setInstallMessage('ScanPatrimônio foi instalado com sucesso!');
      setIsInstallable(false);
      setInstallPrompt(null);
    };

    window.addEventListener('appinstalled', handleAppInstalled);
    
    // Check if running in standalone mode (already installed)
    if (window.matchMedia('(display-mode: standalone)').matches) {
       setInstallMessage('O aplicativo já está instalado.');
       setIsInstallable(false);
    } else {
        setTimeout(() => {
            if (!installPrompt && !isInstallable) {
                setInstallMessage('Seu navegador não suporta instalação direta. Siga as instruções manuais abaixo.');
            }
        }, 3000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [isInstallable, installPrompt]);

  const handleInstallClick = async () => {
    if (!installPrompt) {
      setInstallMessage('A instalação direta não está disponível. Siga as instruções do seu navegador.');
      return;
    }
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallMessage('ScanPatrimônio foi instalado com sucesso!');
      setIsInstallable(false);
    } else {
      setInstallMessage('Instalação cancelada. Você pode instalar posteriormente.');
    }
    setInstallPrompt(null);
  };

  return (
    <>
      <style jsx global>{`
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
        body {
            background-color: #f5f7fa;
            color: #333;
            line-height: 1.6;
            padding: 20px;
            max-width: 1000px;
            margin: 0 auto;
        }
        header {
            text-align: center;
            margin-bottom: 30px;
            padding: 20px;
            background: linear-gradient(135deg, #2F74B5 0%, #3A8EDD 100%);
            color: white;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        h1 { font-size: 2.5rem; margin-bottom: 10px; }
        h2 { font-size: 1.8rem; margin: 25px 0 15px; color: #2F74B5; }
        .container { display: flex; flex-direction: column; gap: 30px; }
        .card { background: white; padding: 25px; border-radius: 10px; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05); }
        .step { display: flex; align-items: flex-start; margin-bottom: 20px; }
        .step-number { background-color: #2F74B5; color: white; width: 35px; height: 35px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; margin-right: 15px; flex-shrink: 0; }
        .step-content { flex: 1; }
        .browser-icons { display: flex; gap: 20px; margin: 20px 0; flex-wrap: wrap; }
        .browser-icon { text-align: center; flex: 1; min-width: 100px; }
        .browser-icon-emoji { font-size: 40px; }
        .permissions { background-color: #f0f7ff; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .permissions ul { margin-left: 20px; }
        .btn { display: inline-block; background-color: #2F74B5; color: white; padding: 12px 25px; border-radius: 5px; text-decoration: none; font-weight: bold; margin-top: 10px; cursor: pointer; border: none; transition: background-color 0.3s; }
        .btn:hover:not(:disabled) { background-color: #3A8EDD; }
        .btn:disabled { background-color: #999; cursor: not-allowed; }
        .hidden { display: none; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #666; font-size: 0.9rem; }
        @media (max-width: 768px) {
            h1 { font-size: 2rem; }
            h2 { font-size: 1.5rem; }
            .step { flex-direction: column; }
            .step-number { margin-bottom: 10px; }
        }
      `}</style>
      <header>
        <h1>ScanPatrimônio</h1>
        <p>Garantindo a instalação do PWA em seu dispositivo</p>
      </header>
      <div className="container">
        <div className="card">
          <h2>Como instalar o aplicativo ScanPatrimônio</h2>
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-content">
              <h3>Use um navegador compatível</h3>
              <p>Para a melhor experiência, use um dos navegadores abaixo no seu dispositivo móvel:</p>
              <div className="browser-icons">
                  <div className="browser-icon">
                      <div>Chrome (Android)</div>
                      <div className="browser-icon-emoji">📱</div>
                  </div>
                  <div className="browser-icon">
                      <div>Safari (iOS)</div>
                      <div className="browser-icon-emoji">📱</div>
                  </div>
                  <div className="browser-icon">
                      <div>Edge</div>
                      <div className="browser-icon-emoji">💻</div>
                  </div>
              </div>
            </div>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-content">
              <h3>Procure a opção de instalação</h3>
              <p><strong>No Android (Chrome):</strong> Procure o menu (três pontos) e selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</p>
              <p className="mt-2"><strong>No iOS (Safari):</strong> Toque no ícone de compartilhar (quadrado com uma seta para cima) e, no menu que aparecer, role para baixo e selecione <strong>"Adicionar à Tela de Início"</strong>.</p>
            </div>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-content">
              <h3>Conceda as permissões necessárias</h3>
              <p>Ao usar o aplicativo pela primeira vez, ele solicitará permissões para funcionar corretamente. É crucial que você as aceite.</p>
              <div className="permissions">
                <ul>
                  <li><strong>Câmera:</strong> Essencial para escanear os códigos de QR e de barras dos patrimônios.</li>
                  <li><strong>Notificações:</strong> Para receber alertas importantes.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="card">
          <h2>Problemas com a instalação?</h2>
          <p>Se você não encontrar a opção de instalar ou se o botão abaixo estiver desabilitado, siga os passos manuais descritos acima.</p>
          <button id="installButton" className="btn" onClick={handleInstallClick} disabled={!isInstallable}>
            Instalar ScanPatrimônio Agora
          </button>
          <p id="installMessage" style={{ color: '#2F74B5', marginTop: '10px' }}>{installMessage}</p>
        </div>
      </div>
      <div className="footer">
        <p>ScanPatrimônio &copy; {new Date().getFullYear()} - Todos os direitos reservados</p>
      </div>
    </>
  );
};

export default PwaInstallPage;
