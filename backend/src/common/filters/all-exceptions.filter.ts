/**
 * Capa de Seguridad y Transversal: Con este filtro global de excepciones evito que se filtren
 * stack traces, nombres de tablas o consultas SQL al cliente.
 */
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
// Aquí defino la clase principal de backend/src/common/filters/all-exceptions.filter.ts
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    // Obtengo el contexto HTTP y el objeto de respuesta
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    // Determino el código de estado HTTP sin exponer detalles internos
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    // Devuelvo un mensaje seguro en español cuando ocurre un error inesperado
    const message =
      exception instanceof HttpException
        ? exception.message
        : 'Error interno del servidor. Intenta nuevamente.';

    if (!(exception instanceof HttpException)) {
      console.error('[OWASP Filter] Error interno:', exception);
    }

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
