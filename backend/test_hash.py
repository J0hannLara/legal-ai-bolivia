# test_password.py
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def test_password():
    password = "Password123"
    
    print(f"🔑 Probando contraseña: {password}")
    print(f"📏 Longitud: {len(password)}")
    print(f"📏 Longitud en bytes: {len(password.encode('utf-8'))}")
    
    # Hashear
    hashed = pwd_context.hash(password)
    print(f"🔒 Hash: {hashed}")
    
    # Verificar
    is_valid = pwd_context.verify(password, hashed)
    print(f"✅ Verificación: {is_valid}")
    
    # Probar con contraseña larga
    long_password = "a" * 100
    print(f"\n🔑 Probando contraseña larga: {long_password[:20]}...")
    hashed_long = pwd_context.hash(long_password[:72])
    is_valid_long = pwd_context.verify(long_password[:72], hashed_long)
    print(f"✅ Verificación (truncada): {is_valid_long}")

if __name__ == "__main__":
    test_password()