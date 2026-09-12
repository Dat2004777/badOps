import { Request, Response } from "express";
import { memberService } from "../services/member.service";

export const memberController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const data = await memberService.getAll();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Lỗi lấy danh sách thành viên", error });
    }
  },
  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "ID thành viên không hợp lệ" });
      }
      const member = await memberService.getById(id);
      if (!member) {
        return res.status(404).json({ message: "Không tìm thấy thành viên" });
      }
      res.json(member);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server", error });
    }
  },
  create: async (req: Request, res: Response) => {
    try {
      const { fullName } = req.body;
      if (!fullName || typeof fullName !== "string" || !fullName.trim()) {
        return res
          .status(400)
          .json({ message: "Tên thành viên không được để trống" });
      }
      const newMember = await memberService.create({
        fullName: fullName.trim(),
      });
      res.status(201).json(newMember);
    } catch (error) {
      res.status(500).json({ message: "Lỗi tạo thành viên", error });
    }
  },
  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "ID thành viên không hợp lệ" });
      }
      const { fullName } = req.body;
      const updateData: { fullName?: string } = {};

      if (fullName !== undefined) {
        if (typeof fullName !== "string" || !fullName.trim()) {
          return res
            .status(400)
            .json({ message: "Tên thành viên không được để trống" });
        }
        updateData.fullName = fullName.trim();
      }
      const updated = await memberService.update(id, updateData);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Lỗi cập nhật thành viên", error });
    }
  },
  delete: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "ID thành viên không hợp lệ" });
      }
      const deletedMember = await memberService.delete(id);
      res.json({
        message: "Xóa thành viên thành công",
        data: deletedMember,
      });
    } catch (error) {
      res.status(500).json({ message: "Lỗi xóa thành viên", error });
    }
  },
};
