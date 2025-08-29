import Joi from 'joi';

export const email = Joi.string().email().max(120).required();
export const name = Joi.string().min(20).max(60).required();
export const address = Joi.string().max(400).required();
export const password = Joi.string()
  .min(8).max(16)
  .pattern(/[A-Z]/, 'uppercase')
  .pattern(/[!@#$%^&*(),.?":{}|<>\[\];'`~_+-=]/, 'special')
  .required();

export const role = Joi.string().valid('ADMIN', 'USER', 'OWNER').required();
export const ratingValue = Joi.number().integer().min(1).max(5).required();
