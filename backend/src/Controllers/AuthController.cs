using Microsoft.AspNetCore.Mvc;
using ProductosAPI.DTOs;
using ProductosAPI.Services;

namespace ProductosAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    /// <summary>Iniciar sesión</summary>
    [HttpPost("login")]
    public async Task<ActionResult<ApiResponseDto<AuthResponseDto>>> Login([FromBody] LoginDto dto)
    {
        if (!ModelState.IsValid)
        {
            var errores = ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => e.ErrorMessage)
                .ToList();
            return BadRequest(ApiResponseDto<AuthResponseDto>.Fail("Datos inválidos", errores));
        }

        var resultado = await _authService.LoginAsync(dto);

        if (resultado == null)
            return Unauthorized(ApiResponseDto<AuthResponseDto>.Fail("Credenciales incorrectas"));

        return Ok(ApiResponseDto<AuthResponseDto>.Ok(resultado, "Sesión iniciada correctamente"));
    }

    /// <summary>Registrar nuevo usuario</summary>
    [HttpPost("register")]
    public async Task<ActionResult<ApiResponseDto<AuthResponseDto>>> Register([FromBody] RegisterDto dto)
    {
        if (!ModelState.IsValid)
        {
            var errores = ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => e.ErrorMessage)
                .ToList();
            return BadRequest(ApiResponseDto<AuthResponseDto>.Fail("Datos inválidos", errores));
        }

        if (await _authService.EmailExisteAsync(dto.Email))
            return Conflict(ApiResponseDto<AuthResponseDto>.Fail("El email ya está registrado"));

        var resultado = await _authService.RegisterAsync(dto);

        if (resultado == null)
            return BadRequest(ApiResponseDto<AuthResponseDto>.Fail("Error al registrar el usuario"));

        return CreatedAtAction(nameof(Login), ApiResponseDto<AuthResponseDto>.Ok(resultado, "Usuario registrado correctamente"));
    }
}
