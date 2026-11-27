import * as requestService from '../services/request.service.js';
import { changeStatusSchema, createNoteSchema, createRequestSchema, listRequestsSchema, updateRequestSchema } from '../validators/request.validators.js';

export async function list(req, res) {
  res.json(await requestService.listRequests(listRequestsSchema.parse(req.query)));
}
export async function create(req, res) {
  res.status(201).json(await requestService.createRequest(createRequestSchema.parse(req.body), req.agent.sub));
}
export async function getOne(req, res) {
  res.json(await requestService.getRequest(req.params.id));
}
export async function update(req, res) {
  res.json(await requestService.updateRequest(req.params.id, updateRequestSchema.parse(req.body)));
}
export async function changeStatus(req, res) {
  res.json(await requestService.changeStatus(req.params.id, changeStatusSchema.parse(req.body)));
}
export async function addNote(req, res) {
  const { body } = createNoteSchema.parse(req.body);
  res.status(201).json(await requestService.addNote(req.params.id, body, req.agent.sub));
}
export async function remove(req, res) {
  await requestService.removeRequest(req.params.id);
  res.status(204).send();
}
