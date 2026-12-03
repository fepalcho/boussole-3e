import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import {
  type Utilisateur,
  VERIFICATEUR_JETON,
  type VerificateurJeton,
} from './verificateur-jeton.js';

interface RequeteAuthentifiee {
  headers: Record<string, string | undefined>;
  utilisateur?: Utilisateur;
}

/** Exige un jeton « Authorization: Bearer … » valide ; sinon 401, sans détail sur la cause. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(VERIFICATEUR_JETON) private readonly verificateur: VerificateurJeton) {}

  async canActivate(contexte: ExecutionContext): Promise<boolean> {
    const requete = contexte.switchToHttp().getRequest<RequeteAuthentifiee>();
    const [schema, jeton] = (requete.headers.authorization ?? '').split(' ');
    if (schema !== 'Bearer' || !jeton) throw new UnauthorizedException();
    try {
      requete.utilisateur = await this.verificateur.verifier(jeton);
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}

/** Élève connecté, déposé sur la requête par AuthGuard. */
export const UtilisateurConnecte = createParamDecorator(
  (_: unknown, contexte: ExecutionContext): Utilisateur =>
    contexte.switchToHttp().getRequest<RequeteAuthentifiee>().utilisateur!,
);
