// Instância única do Prisma Client (camada de persistência).
import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()
