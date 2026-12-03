import { prisma } from './db/prisma';
import { InMemoryIncidentRepository } from './repositories/in-memory-incident.repository';
import { InMemoryEquipmentRepository } from './repositories/in-memory-equipment.repository';
import { InMemoryUserRepository } from './repositories/in-memory-user.repository';
import { InMemoryRoomRepository } from './repositories/in-memory-room.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { EquipmentService } from './services/equipment.service';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';
import { UserService } from './services/user.service';
import { RoomService } from './services/room.service';

const loanRepository = new PrismaLoanRepository(prisma);
const incidentRepository = new InMemoryIncidentRepository();
const userRepository = new InMemoryUserRepository();
const equipmentRepository = new InMemoryEquipmentRepository();
const roomRepository = new InMemoryRoomRepository();

export const loanService = new LoanService(loanRepository);
export const incidentService = new IncidentService(incidentRepository);
export const userService = new UserService(userRepository);
export const equipmentService = new EquipmentService(equipmentRepository);
export const roomService = new RoomService(roomRepository);
