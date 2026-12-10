/**
 * Bloco de anúncio Google AdSense responsivo no rodapé da aplicação.
 * Porta o include `advertising.html` (estilo `horizontal`) do site Jekyll:
 * mesmo client `ca-pub-1710447158146560` e slot `7597186332`, com o formato
 * 728x90 que reduz para 468x60 em telas estreitas.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { useEffect, useRef } from 'react';
import { LoggerFactory } from '../../../shared/logging/Logger';

const log = LoggerFactory.get('AdBanner.tsx');

/** Cliente AdSense do domínio carlosdelfino.eti.br (ads.yml / _config.yml do site Jekyll). */
const AD_CLIENT = 'ca-pub-1710447158146560';
/** Slot do layout horizontal 728x90 definido em `_data/ads.yml`. */
const AD_SLOT_HORIZONTAL = '7597186332';

declare global {
  interface Window {
    /** Fila de comandos do script adsbygoogle.js. */
    adsbygoogle?: unknown[];
  }
}

/**
 * Renderiza um `<ins class="adsbygoogle">` e empurra o pedido na fila global.
 * O `<script>` do AdSense é carregado uma única vez no `<head>` do index.html;
 * aqui apenas registramos a unidade. Falhas (ex.: bloqueador de anúncios) são
 * logadas e não quebram a aplicação.
 */
export function AdBanner() {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      log.info('mount', 'unidade AdSense registrada', { slot: AD_SLOT_HORIZONTAL });
    } catch (err) {
      log.warn('mount', 'falha ao registrar unidade AdSense (bloqueador?)', { error: String(err) });
    }
  }, []);

  return (
    <aside className="adsh" aria-label="Publicidade">
      <ins
        className="adsbygoogle responsive-ads"
        style={{ display: 'inline-block' }}
        data-ad-client={AD_CLIENT}
        data-ad-slot={AD_SLOT_HORIZONTAL}
      />
    </aside>
  );
}
