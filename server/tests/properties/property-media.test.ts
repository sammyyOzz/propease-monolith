import { v2 as cloudinary } from 'cloudinary';
import propertyRepository from '../../src/modules/properties/property.repository';
import propertyService from '../../src/modules/properties/property.service';
import cloudinaryService from '../../src/services/cloudinary.service';
import { UserRoles } from '../../src/modules/users/user.types';

jest.mock('../../src/modules/properties/property.repository', () => ({
  __esModule: true,
  default: { findManageable: jest.fn(), update: jest.fn() },
}));

const repo = propertyRepository as jest.Mocked<typeof propertyRepository>;
const landlord = {
  userId: '64b7f0c2a1b2c3d4e5f60718',
  email: 'l@example.com',
  role: UserRoles.USER,
};

const IMAGE =
  'https://res.cloudinary.com/demo/image/upload/v1796995852/propease/properties/ridnk4cvszu9muvckf97.png';
const VIDEO =
  'https://res.cloudinary.com/demo/video/upload/v1796995868/propease/properties/qdxs1obtnftbrn031qdn.mp4';
const PDF = 'https://res.cloudinary.com/demo/raw/upload/v1796995900/propease/docs/brochure.pdf';

describe('property media on edit', () => {
  let deleteByUrls: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    repo.findManageable.mockResolvedValue({
      _id: 'p1',
      totalUnits: 0,
      images: [IMAGE, VIDEO],
    } as never);
    repo.update.mockResolvedValue({ _id: 'p1' } as never);
    deleteByUrls = jest.spyOn(cloudinaryService, 'deleteByUrls').mockResolvedValue();
  });

  afterEach(() => {
    deleteByUrls.mockRestore();
  });

  it('keeps every file when nothing was removed (the old bug deleted them all)', async () => {
    await propertyService.updateProperty('p1', landlord, {
      title: 'New title',
      images: [IMAGE, VIDEO],
    });

    expect(deleteByUrls).toHaveBeenCalledWith([]);
  });

  it('keeps existing files when new ones are added', async () => {
    const added = 'https://res.cloudinary.com/demo/image/upload/v1/propease/properties/new.jpg';
    await propertyService.updateProperty('p1', landlord, { images: [IMAGE, VIDEO, added] });

    expect(deleteByUrls).toHaveBeenCalledWith([]);
  });

  it('deletes only the file that was removed', async () => {
    await propertyService.updateProperty('p1', landlord, { images: [IMAGE] });

    expect(deleteByUrls).toHaveBeenCalledWith([VIDEO]);
  });

  it('leaves media alone when the edit does not touch it', async () => {
    await propertyService.updateProperty('p1', landlord, { title: 'Only the title' });

    expect(deleteByUrls).not.toHaveBeenCalled();
  });

  it('deletes after saving, so a failed save loses nothing', async () => {
    repo.update.mockRejectedValue(new Error('db down'));

    await expect(propertyService.updateProperty('p1', landlord, { images: [] })).rejects.toThrow(
      'db down',
    );
    expect(deleteByUrls).not.toHaveBeenCalled();
  });
});

describe('cloudinaryService.deleteByUrls', () => {
  it('deletes each file with the resource type in its URL', async () => {
    const destroy = jest.spyOn(cloudinary.uploader, 'destroy').mockResolvedValue({ result: 'ok' });

    await cloudinaryService.deleteByUrls([IMAGE, VIDEO, PDF]);

    expect(destroy).toHaveBeenCalledWith('propease/properties/ridnk4cvszu9muvckf97', {
      resource_type: 'image',
    });
    expect(destroy).toHaveBeenCalledWith('propease/properties/qdxs1obtnftbrn031qdn', {
      resource_type: 'video',
    });
    // Raw files keep their extension in the public id
    expect(destroy).toHaveBeenCalledWith('propease/docs/brochure.pdf', { resource_type: 'raw' });
  });

  it('does nothing for an empty list', async () => {
    const destroy = jest.spyOn(cloudinary.uploader, 'destroy');
    destroy.mockClear();

    await cloudinaryService.deleteByUrls([]);

    expect(destroy).not.toHaveBeenCalled();
  });
});
