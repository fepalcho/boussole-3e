import { AccordPage } from './pages/accord';
import { Routes } from '@angular/router';
import { Accueil } from './pages/accueil';
import { QuestionnairePage } from './pages/questionnaire';
import { ComptePage } from './pages/compte';
import { ResultatsPage } from './pages/resultats';

export const routes: Routes = [
  { path: '', component: Accueil, title: 'Boussole 3e' },
  { path: 'questionnaire', component: QuestionnairePage, title: 'Questionnaire · Boussole 3e' },
  { path: 'resultats', component: ResultatsPage, title: 'Tes pistes de métiers · Boussole 3e' },
  { path: 'compte', component: ComptePage, title: 'Mon compte · Boussole 3e' },
  { path: 'accord/:jeton', component: AccordPage, title: 'Accord parental · Boussole 3e' },
  { path: '**', redirectTo: '' },
];
