import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';
import { bootstrapApplication } from '@angular/platform-browser';

import { App } from './app/app';
import { appConfig } from './app/app.config';

// Needed by DecimalPipe/CurrencyPipe to format COP with es-CO grouping.
registerLocaleData(localeEsCo, 'es-CO');

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
