/** El módulo todavía no existe en el backend: la pantalla lo dice en vez de mostrar ceros. */
export class ModuleUnavailableError extends Error {}
/** Otra persona guardó cambios después de que se abrió el formulario. */
export class StaleError extends Error {}
/** Ya existe otro registro activo con ese nombre. */
export class DuplicateError extends Error {}
/** Ya hay un pago confirmado igual; se puede repetir si de verdad son dos. */
export class PossibleDuplicateError extends Error {}

/** El backend rechazó la acción por una regla; su mensaje ya es para el usuario. */
export class RefusedError extends Error {}

/** Texto para el usuario cuando falla un guardado. */
export function saveErrorText(err: unknown): string {
  if (err instanceof ModuleUnavailableError) return 'Este módulo aún no está conectado al servidor.';
  if (err instanceof StaleError) return 'Otra persona cambió este registro. Vuelve a abrirlo para ver los datos actuales.';
  if (err instanceof DuplicateError) return 'Ya existe uno activo con ese nombre.';
  if (err instanceof RefusedError) return err.message;
  return 'No se pudo guardar. Intenta de nuevo.';
}
