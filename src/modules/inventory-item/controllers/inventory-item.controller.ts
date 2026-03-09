import { Body, Controller, Get, Param, Post, UseGuards, Request, Patch, } from "@nestjs/common";
import { InventoryItemService } from "../services/inventory-item.service";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";

@Controller('inventory-item')
export class InventoryItemController {
  constructor(private inventoryItemService: InventoryItemService) { }

  @UseGuards(JwtAuthGuard)
  @Get("/:id/inventory-item-list")
  findAllInventoryItem(@Param("id") id: number) {
    return this.inventoryItemService.findInventoryitemList(id);
  }


  @Post("/recycle-inventory-items")
  recycleInventoryItems(
    @Body() body: {
      inventoryItems: { inventoryId: number; listingId?: number; }[];
      action: string;
      itemTypeDescription: string;
    },
    @Request() req,
  ) {
    const { inventoryItems, itemTypeDescription, action } = body;
    return this.inventoryItemService.recycleInventoryItems(req.user.userId, inventoryItems, itemTypeDescription, action);
  }

  @UseGuards(JwtAuthGuard)
  @Patch("/:itemId/update-lb-code")
  updateLockboxCode(
    @Param("itemId") itemId: number,
    @Body("newCode") newCode: string,
    @Body("codeType") codeType: string,
    @Request() req
  ) {
    return this.inventoryItemService.updateLockboxCode(req.user.userId,itemId, newCode,codeType);
  }
}
