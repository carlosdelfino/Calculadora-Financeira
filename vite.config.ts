/**
 * Configuração do Vite para a Calculadora Financeira.
 * Define o caminho base usado na publicação em GitHub Pages
 * (https://<usuario>.github.io/Calculadora-Financeira/) e o ambiente de testes Vitest.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Caminho base da aplicação publicada.
 * Pode ser sobrescrito pela variável `VITE_BASE` (ex.: `/` para domínio próprio);
 * alterá-lo sem ajustar o GitHub Pages quebra o carregamento dos assets.
 */
const base = process.env.VITE_BASE ?? '/Calculadora-Financeira/';

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
