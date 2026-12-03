import { prisma } from './db/prisma';
import { PrismaIncidentRepository } from './repositories/prisma-incident.repository';
import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { PrismaRoomRepository } from './repositories/prisma-room.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { EquipmentService } from './services/equipment.service';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';
import { UserService } from './services/user.service';
import { RoomService } from './services/room.service';

const loanRepository = new PrismaLoanRepository(prisma);
const incidentRepository = new PrismaIncidentRepository(prisma);
const userRepository = new PrismaUserRepository(prisma);
const equipmentRepository = new PrismaEquipmentRepository(prisma);
const roomRepository = new PrismaRoomRepository(prisma);

export const loanService = new LoanService(loanRepository);
export const incidentService = new IncidentService(incidentRepository);
export const userService = new UserService(userRepository);
export const equipmentService = new EquipmentService(equipmentRepository);
export const roomService = new RoomService(roomRepository);
