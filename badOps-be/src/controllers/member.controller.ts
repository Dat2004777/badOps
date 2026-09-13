import { Request, Response } from "express";
import { memberService } from "../services/member.service";

export const memberController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const data = await memberService.getAll();
      return res.status(200).json(data);
    } catch (error: any) {
      console.log("Lỗi tại getAll: memberController", error);
      return res.status(500).json({ message: "Lỗi lấy danh sách thành viên", error: error?.message });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const member = await memberService.getById(id);
      if (!member) return res.status(404).json({ message: "Không tìm thấy thành viên" });
      return res.status(200).json(member);
    } catch (error: any) {
      console.log("Lỗi tại getById: memberController", error);
      return res.status(500).json({ message: "Lỗi server", error: error?.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const newMember = await memberService.create(req.body);
      return res.status(201).json(newMember);
    } catch (error: any) {
      console.log("Lỗi tại create: memberController", error);
      return res.status(500).json({ message: "Lỗi tạo thành viên", error: error?.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const updatedMember = await memberService.update(id, req.body);
      if (!updatedMember) return res.status(404).json({ message: "Không tìm thấy thành viên để cập nhật" });
      return res.status(200).json(updatedMember);
    } catch (error: any) {
      console.log("Lỗi tại update: memberController", error);
      return res.status(500).json({ message: "Lỗi cập nhật thành viên", error: error?.message });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const deletedMember = await memberService.delete(id);
      if (!deletedMember) return res.status(404).json({ message: "Không tìm thấy thành viên để xóa" });
      return res.status(200).json({
        message: "Xóa thành viên thành công",
        data: deletedMember,
      });
    } catch (error: any) {
      console.log("Lỗi tại delete: memberController", error);
      return res.status(500).json({ message: "Lỗi xóa thành viên", error: error?.message });
    }
  },
};
